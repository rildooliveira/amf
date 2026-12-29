import { AssetKey } from './assetManager';
import type { GenderId } from './characterCreator';
import { Language, StoryAct } from './game/config';
import { ITEM_CATALOG, ItemId } from './game/farming';
import { formatDialogue, PlayerIdentityContext } from './pronouns';
import { GiftReactionTier, NPC_CATALOG, NpcId, ReputationKind } from './relationships';
import { SeasonId, WeatherId } from './time';

export type PortraitExpression =
  | 'neutral'
  | 'happy'
  | 'worried'
  | 'angry'
  | 'dark'
  | 'sarcastic';

export type ChoiceArchetype = 'empathetic' | 'pragmatic' | 'sarcastic';

export interface DialogueChoice {
  archetype: ChoiceArchetype;
  text: Record<Language, string>;
  affinityDelta?: { npcId: NpcId; amount: number };
  affinityDeltas?: Array<{ npcId: NpcId; amount: number }>;
  reputationDelta?: { kind: ReputationKind; amount: number };
  /** Hidden morality shift (- = goodness, + = evil) */
  moralityDelta?: number;
  /** Optional engine hook invoked when player selects this choice */
  customActionId?: string;
  nextNodeId: string;
}

export interface DialogueReward {
  itemId: ItemId;
  quantity: number;
}

export interface DialogueNode {
  id: string;
  speakerId: NpcId;
  speakerNameOverride?: Record<Language, string>;
  expression: PortraitExpression;
  text: Record<Language, string>;
  choices?: DialogueChoice[];
  nextNodeId?: string | null;
  reward?: DialogueReward;
}

export interface DialogueSnapshot {
  active: boolean;
  scriptId: string | null;
  speakerId: NpcId;
  speakerNameOverride?: string;
  expression: PortraitExpression;
  fullText: string;
  visibleText: string;
  isLineComplete: boolean;
  choices: Array<{
    index: number;
    archetype: ChoiceArchetype;
    text: string;
  }>;
  selectedChoiceIndex: number;
}

export interface DialogueCallbacks {
  onAffinityChange: (npcId: NpcId, amount: number) => void;
  onReputationChange: (kind: ReputationKind, amount: number) => void;
  onMoralityChange?: (delta: number) => void;
  onCustomAction?: (actionId: string) => void;
  onReward: (reward: DialogueReward) => void;
  onScriptComplete: (scriptId: string) => void;
  onTypeBlip?: () => void;
}

export const NPC_PORTRAIT_ASSET_KEYS: Readonly<Record<NpcId, AssetKey>> = {
  gideon: 'gideonNeutral',
  bartolomeu: 'bartolomeuNeutral',
  clara: 'claraNeutral',
  helena: 'helenaNeutral',
  silas: 'silasNeutral',
  livia: 'liviaNeutral',
  camila: 'camilaNeutral',
  mateus: 'mateusNeutral',
  tenorio: 'tenorioNeutral',
  maria_helena: 'mariaHelenaNeutral',
  bruto: 'brutoNeutral',
  lucas: 'lucasNeutral',
  rafael: 'rafaelNeutral',
  beatriz: 'beatrizNeutral',
  sofia: 'sofiaNeutral',
  arthur: 'arthurNeutral',
  valentin: 'valentinNeutral',
  samira: 'samiraNeutral',
  henrique: 'henriqueNeutral',
  joselia: 'joseliaNeutral',
  bento: 'bentoNeutral',
  vespera: 'vesperaNeutral',
  marcos: 'marcosNeutral',
  shadow_merchant: 'shadowMerchantNeutral',
  valdir: 'valdirNeutral',
  otavio_alencar: 'otavioAlencarNeutral',
  cecilia_alencar: 'ceciliaAlencarNeutral',
  marina_alencar: 'marinaAlencarNeutral',
  pastor_jonas: 'pastorJonasNeutral',
  ester_nogueira: 'esterNogueiraNeutral',
  gabriel_nogueira: 'gabrielNogueiraNeutral',
  vitor_vasconcelos: 'vitorVasconcelosNeutral',
  monica_vasconcelos: 'monicaVasconcelosNeutral',
  isabela_vasconcelos: 'isabelaVasconcelosNeutral',
  pedrinho_vasconcelos: 'pedrinhoVasconcelosNeutral',
  tereza_ferraz: 'terezaFerrazNeutral',
  caua_ferraz: 'cauaFerrazNeutral',
  bia_ferraz: 'biaFerrazNeutral',
  raimundo_moreira: 'raimundoMoreiraNeutral',
  lucia_moreira: 'luciaMoreiraNeutral',
  taina_moreira: 'tainaMoreiraNeutral',
  rildo_fernandes: 'rildoFernandesNeutral',
  samuel_fernandes: 'samuelFernandesNeutral',
  matheus_henrique: 'matheusHenriqueNeutral',
  heitor: 'heitorNeutral',
};

export function getPortraitAssetKey(
  speakerId: NpcId,
  _expression: PortraitExpression
): AssetKey {
  return NPC_PORTRAIT_ASSET_KEYS[speakerId];
}

/**
 * Scene 01 — "A Chegada à Fazenda Raiz-Funda" / "Arrival at Deep-Root Farm"
 * 100% bilingual PT-BR / EN branching prologue with Gideon.
 */
export function buildPrologueScene01(): Record<string, DialogueNode> {
  return {
    intro_1: {
      id: 'intro_1',
      speakerId: 'gideon',
      expression: 'sarcastic',
      text: {
        'pt-BR': 'Ora, ora. Olhem só o que a diligência da capital desovou no portão.',
        en: 'Well, well. Look what the capital stagecoach dumped at the gate.',
      },
      nextNodeId: 'intro_2',
    },
    intro_2: {
      id: 'intro_2',
      speakerId: 'gideon',
      expression: 'neutral',
      text: {
        'pt-BR':
          '{Art} {heir} de Alistair Vane... {name}, se a certidão no meu bolso não mente. Eu sou Gideão — tecnicamente um espantalho, oficialmente o inventariante destas ruínas.',
        en: "Alistair Vane's {heir}... {name}, if the deed in my pocket isn't lying. I'm Gideon — technically a scarecrow, officially the caretaker of these ruins.",
      },
      choices: [
        {
          archetype: 'empathetic',
          text: {
            'pt-BR':
              'Não me entenda mal, Gideão... só estou aqui porque perdi tudo na cidade. {Thanks} por segurar as pontas.',
            en: "Don't get me wrong, Gideon... I'm only here because I lost everything in the city. Thank you for holding the fort.",
          },
          affinityDelta: { npcId: 'gideon', amount: 15 },
          reputationDelta: { kind: 'benefactor', amount: 5 },
          nextNodeId: 'emp_1',
        },
        {
          archetype: 'pragmatic',
          text: {
            'pt-BR':
              'Assim que eu quitar minhas dívidas, talvez eu vá embora. Qual o estado das contas e das ferramentas?',
            en: "Once I pay off my debts, I might leave. What's the state of the accounts and the tools?",
          },
          affinityDelta: { npcId: 'gideon', amount: 15 },
          reputationDelta: { kind: 'tycoon', amount: 5 },
          nextNodeId: 'prag_1',
        },
        {
          archetype: 'sarcastic',
          text: {
            'pt-BR':
              'Esse mato todo parece trabalho demais... Só vim porque a falência não me deixou outra saída.',
            en: 'All these weeds look like way too much work... I only came because bankruptcy left me no other way out.',
          },
          affinityDelta: { npcId: 'gideon', amount: 20 },
          nextNodeId: 'sarc_1',
        },
      ],
    },

    emp_1: {
      id: 'emp_1',
      speakerId: 'gideon',
      expression: 'worried',
      text: {
        'pt-BR':
          '...Hmph. Civilidade genuína vinda da capital? Acho que a bruma finalmente me embolorou os ouvidos de estopa.',
        en: '...Hmph. Genuine courtesy from the capital? The mist must have finally mildewed my burlap ears.',
      },
      nextNodeId: 'emp_2',
    },
    emp_2: {
      id: 'emp_2',
      speakerId: 'gideon',
      expression: 'neutral',
      text: {
        'pt-BR':
          'Não se preocupe comigo, {name}. Eu não durmo, não como e tenho paciência de sobra para esperar a terra acordar.',
        en: "Don't fret over me, {name}. I don't sleep, I don't eat, and I have plenty of patience to wait for this soil to wake.",
      },
      nextNodeId: 'outro_1',
    },

    prag_1: {
      id: 'prag_1',
      speakerId: 'gideon',
      expression: 'happy',
      text: {
        'pt-BR':
          'Ha! Direto aos números e ao ferro, {name}, exatamente como o velho Alistair. Já gostei do seu ritmo.',
        en: 'Ha! Straight to the ledger and the iron, {name}, just like old Alistair. I already like your pace.',
      },
      nextNodeId: 'prag_2',
    },
    prag_2: {
      id: 'prag_2',
      speakerId: 'gideon',
      expression: 'neutral',
      text: {
        'pt-BR':
          'A enxada e o regador estão prontos, a Caixa de Embarque espera junto à casa e o solo central pede trabalho antes do anoitecer.',
        en: 'Your hoe and watering can are ready, the Shipping Box waits beside the house, and the central plot begs for work before dusk.',
      },
      nextNodeId: 'outro_1',
    },

    sarc_1: {
      id: 'sarc_1',
      speakerId: 'gideon',
      expression: 'sarcastic',
      text: {
        'pt-BR':
          'Heh... Muito bem, {art} {rookie} tem língua afiada! Guarde bem esse veneno, {name}: você vai precisar dele quando pisar na Prefeitura de Cinzaverde.',
        en: "Heh... Well now, the {rookie} has a sharp tongue! Save that venom, {name}—you'll need every drop when you step into Cinzaverde Town Hall.",
      },
      nextNodeId: 'sarc_2',
    },
    sarc_2: {
      id: 'sarc_2',
      speakerId: 'gideon',
      expression: 'neutral',
      text: {
        'pt-BR':
          'Lama temos de sobra, música fúnebre ainda dá tempo de contratar — mas primeiro vamos ver se você faz alguma raiz brotar.',
        en: "We've got plenty of mud, and there's still time to hire a funeral band—but first let's see if you can coax a single root to sprout.",
      },
      nextNodeId: 'outro_1',
    },

    outro_1: {
      id: 'outro_1',
      speakerId: 'gideon',
      expression: 'neutral',
      reward: { itemId: 'seed_mist_turnip', quantity: 5 },
      text: {
        'pt-BR':
          '{Welcome} à Raiz-Funda, {name}! Tome este presente: cinco sementes extras de Nabo da Bruma para o seu inventário. Comece arando e regando o canteiro central.',
        en: '{Welcome} to Deep-Root, {name}! Take this modest gift: five extra Mist-Turnip seeds for your satchel. Start by tilling and watering the central plot.',
      },
      nextNodeId: 'outro_2',
    },
    outro_2: {
      id: 'outro_2',
      speakerId: 'gideon',
      expression: 'dark',
      text: {
        'pt-BR':
          'Só guarde dois avisos, {heir}: não se afaste da fazenda após o anoitecer, e fique atento às 12 Cartas seladas que Alistair escondeu pelo vale — há duas aqui mesmo, e o Portão Leste leva à Praça Central de Cinzaverde.',
        en: "Just keep two warnings in mind, {heir}: don't stray far after nightfall, and watch for the 12 sealed Cards Alistair hid across the valley—two are right here on the farm, and the East Gate leads straight to Cinzaverde Square.",
      },
      nextNodeId: null,
    },
  };
}

/**
 * Scene 02 — "Burocracia e Pão Quente na Praça Central" / "Red Tape and Warm Bread at Central Square"
 * Triggers automatically on first arrival at Praça Central de Cinzaverde.
 */
export function buildSquareScene02(): Record<string, DialogueNode> {
  return {
    sq_1: {
      id: 'sq_1',
      speakerId: 'bartolomeu',
      expression: 'worried',
      text: {
        'pt-BR':
          'Ah! Finalmente! {Commissioner} {name}, {heir} da Fazenda Raiz-Funda, pisa em Cinzaverde! Sou Bartolomeu Vesper, prefeito desta ilustre comarca — e tenho a Guia Territorial pronta para sua assinatura!',
        en: 'Ah! At last! {Commissioner} {name}, {heir} of Deep-Root Farm, sets foot in Cinzaverde! I am Bartolomeu Vesper, Mayor of this illustrious township—and I have the Territorial Charter ready for your signature!',
      },
      nextNodeId: 'sq_2',
    },
    sq_2: {
      id: 'sq_2',
      speakerId: 'bartolomeu',
      expression: 'angry',
      text: {
        'pt-BR':
          'Os tributos rurais de Alistair Vane acumulam poeira há três estações! Se o formulário 14-B não for protocolado hoje, serei obrigado a aplicar a taxa de juros da bruma!',
        en: "Alistair Vane's rural taxes have been gathering dust for three seasons! If Form 14-B is not filed today, I shall be forced to enforce the mist-arrears surcharge!",
      },
      nextNodeId: 'sq_3',
    },
    sq_3: {
      id: 'sq_3',
      speakerId: 'clara',
      expression: 'angry',
      text: {
        'pt-BR':
          'Bartolomeu Vesper, baixe esse calhamaço agora mesmo! {Pron} mal cruzou o portão da fazenda e você já quer {toHimHer} com carimbo e ameaça de multa?!',
        en: 'Bartolomeu Vesper, put that ledger down this instant! {Pron} barely crossed the farm gate and you are already smothering {obj} with stamps and fine threats?!',
      },
      nextNodeId: 'sq_4',
    },
    sq_4: {
      id: 'sq_4',
      speakerId: 'clara',
      expression: 'happy',
      text: {
        'pt-BR':
          'Não ligue para o prefeito, {dear} {name}. Sou Dona Clara Moinho, dona da padaria aqui ao lado. Acabei de tirar uma fornada de pão quentinho — sirva-se e respire fundo.',
        en: "Pay the Mayor no mind, {dear} {name}. I'm Dona Clara Moinho, keeper of the bakery right over here. I just pulled a batch of warm bread from the hearth—have a slice and catch your breath.",
      },
      choices: [
        {
          archetype: 'empathetic',
          text: {
            'pt-BR':
              'Muito {thanks}, Dona Clara. É bom sentir um pouco de calor humano aqui.',
            en: "Thank you so much, Dona Clara. It's good to feel a bit of human warmth here.",
          },
          affinityDelta: { npcId: 'clara', amount: 25 },
          reputationDelta: { kind: 'benefactor', amount: 10 },
          nextNodeId: 'sq_emp_1',
        },
        {
          archetype: 'pragmatic',
          text: {
            'pt-BR':
              'Prefeito, dê o formulário mais urgente. Vou assinar agora para evitar juros.',
            en: "Mayor, hand me the most urgent form. I'll sign it now to avoid interest.",
          },
          affinityDelta: { npcId: 'bartolomeu', amount: 25 },
          reputationDelta: { kind: 'tycoon', amount: 5 },
          nextNodeId: 'sq_prag_1',
        },
        {
          archetype: 'sarcastic',
          text: {
            'pt-BR':
              'Se cada papel desse pagar uma dívida, recomendo o senhor comer o calhamaço, prefeito.',
            en: 'If every sheet of that pays a debt, I recommend you eat the whole stack, Mayor.',
          },
          affinityDeltas: [
            { npcId: 'clara', amount: 15 },
            { npcId: 'bartolomeu', amount: -10 },
          ],
          nextNodeId: 'sq_sarc_1',
        },
      ],
    },

    // Branch 1: Empathetic (+25 Clara, +10 Benefactor)
    sq_emp_1: {
      id: 'sq_emp_1',
      speakerId: 'clara',
      expression: 'happy',
      text: {
        'pt-BR':
          'Oh, que doçura, {dear}! Cinzaverde anda fria de névoa, mas com gente de coração bom como você, {name}, a praça logo volta a sorrir.',
        en: 'Oh, how sweet, {dear}! Cinzaverde has been chilly with mist lately, but with kind-hearted folk like you, {name}, the square will smile again soon.',
      },
      nextNodeId: 'sq_emp_2',
    },
    sq_emp_2: {
      id: 'sq_emp_2',
      speakerId: 'bartolomeu',
      expression: 'worried',
      text: {
        'pt-BR':
          'Hmph... Calor humano não quita o orçamento municipal, Dona Clara — mas concederei prazo estendido a {commissioner} {name}.',
        en: 'Hmph... Human warmth does not balance the municipal ledger, Dona Clara—yet I shall grant {commissioner} {name} a grace period.',
      },
      nextNodeId: 'sq_outro_1',
    },

    // Branch 2: Pragmatic (+25 Bartolomeu, +5 Tycoon)
    sq_prag_1: {
      id: 'sq_prag_1',
      speakerId: 'bartolomeu',
      expression: 'happy',
      text: {
        'pt-BR':
          'Magnífico, {commissioner} {name}! Ordem, pontualidade e respeito ao selo oficial! Assim que se reergue uma propriedade lucrativa neste vale!',
        en: 'Magnificent, {commissioner} {name}! Order, punctuality, and respect for the civic seal! That is how one revives a profitable estate in this valley!',
      },
      nextNodeId: 'sq_prag_2',
    },
    sq_prag_2: {
      id: 'sq_prag_2',
      speakerId: 'clara',
      expression: 'worried',
      text: {
        'pt-BR':
          'Olha só, {name}, já está virando cúmplice dos carimbos do prefeito... Mesmo assim, não saia da praça de estômago vazio!',
        en: "Look at that, {name}, already playing along with the Mayor's stamps... Even so, don't you dare leave this square on an empty stomach!",
      },
      nextNodeId: 'sq_outro_1',
    },

    // Branch 3: Sarcastic (+15 Clara, -10 Bartolomeu)
    sq_sarc_1: {
      id: 'sq_sarc_1',
      speakerId: 'bartolomeu',
      expression: 'angry',
      text: {
        'pt-BR':
          'Que insolência!! Tinta de arquivo não é condimento, {commissioner} {name}! Vou anotar essa afronta na margem do protocolo!',
        en: 'What insolence!! Archival ink is not a seasoning, {commissioner} {name}! I am logging this affront in the margin of the charter!',
      },
      nextNodeId: 'sq_sarc_2',
    },
    sq_sarc_2: {
      id: 'sq_sarc_2',
      speakerId: 'clara',
      expression: 'happy',
      text: {
        'pt-BR':
          'Hahaha! Ai, {dear}, fazia anos que ninguém tirava o prefeito do sério com tanta elegância! Gideão já andou te ensinando malandragem?',
        en: "Hahaha! Oh, {dear}, it's been years since anyone rattled the Mayor with such flair! Has Gideon already been teaching you sharp wit?",
      },
      nextNodeId: 'sq_outro_1',
    },

    // Shared Closing: Clara gifts 1x Pão de Infusão da Clara (+85 Energy)
    sq_outro_1: {
      id: 'sq_outro_1',
      speakerId: 'clara',
      expression: 'happy',
      reward: { itemId: 'food_clara_bread', quantity: 1 },
      text: {
        'pt-BR':
          'Leve este Pão de Infusão da Clara por conta da casa, {dear} {name} — restaura bastante energia quando a enxada pesar. E passe no balcão da padaria sempre que quiser comprar sementes ou vender sua colheita!',
        en: "Take this Clara's Herbal Bread on the house, {dear} {name}—it restores plenty of energy when the hoe feels heavy. And stop by the bakery counter anytime to buy seeds or sell your harvest!",
      },
      nextNodeId: 'sq_outro_2',
    },
    sq_outro_2: {
      id: 'sq_outro_2',
      speakerId: 'bartolomeu',
      expression: 'neutral',
      text: {
        'pt-BR':
          'Ahem. Quando puder, {commissioner} {name}, consulte também o Mural de Avisos em frente à Prefeitura. E mantenha distância do beco dos fundos — perdi um carimbo antigo por lá na última tempestade.',
        en: 'Ahem. When you have a moment, {commissioner} {name}, do inspect the Notice Board outside Town Hall. And steer clear of the back alley—I misplaced an old civic stamp back there during the last storm.',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Dynamic contextual barks when talking to Gideon after Scene 01.
 */
export function buildGideonBark(params: {
  isNight: boolean;
  unlockedCardsCount: number;
  barkCounter: number;
}): Record<string, DialogueNode> {
  const { isNight, unlockedCardsCount, barkCounter } = params;

  if (isNight) {
    const nightVariant = barkCounter % 2;
    if (nightVariant === 0) {
      return {
        bark: {
          id: 'bark',
          speakerId: 'gideon',
          expression: 'dark',
          text: {
            'pt-BR':
              'A névoa engrossou e já passou das oito... Dizem que a Cripta de Alistair no Cemitério da Colina brilha em esmeralda nestas horas. Se for investigar o subsolo por lá, leve sua lanterna bem acesa.',
            en: "The mist has thickened past eight... They say Alistair's Crypt up at Hilltop Cemetery glows emerald at this hour. If you go exploring the catacombs there, keep your lantern bright.",
          },
          nextNodeId: null,
        },
      };
    }
    return {
      bark: {
        id: 'bark',
        speakerId: 'gideon',
        expression: 'worried',
          text: {
            'pt-BR':
              'Não deixe o relógio bater duas da manhã lá fora, {rookie}. A bruma de Raiz-Funda não perdoa quem cai de exaustão na lama.',
            en: "Don't let the clock strike two in the morning out here, {rookie}. Deep-Root's mist shows no mercy to folk who collapse in the mud.",
          },
          nextNodeId: null,
        },
      };
  }

  if (unlockedCardsCount >= 1 && barkCounter % 2 === 0) {
    if (unlockedCardsCount >= 3) {
      return {
        bark: {
          id: 'bark',
          speakerId: 'gideon',
          expression: 'happy',
          text: {
            'pt-BR':
              'Três ou mais das 12 Cartas já guardadas na sua Mochila, {name}? Até os lampiões da Praça Central devem estar cochichando sobre {art} {heir} de Alistair!',
            en: "Three or more of the 12 Cards already tucked in your Backpack, {name}? Even the street lamps in Cinzaverde Square must be whispering about Alistair's {heir}!",
          },
          nextNodeId: null,
        },
      };
    }
    if (unlockedCardsCount >= 2) {
      return {
        bark: {
          id: 'bark',
          speakerId: 'gideon',
          expression: 'sarcastic',
          text: {
            'pt-BR':
              'Duas das Cartas de Alistair na sua Mochila, {name}?! Ora, e eu achando que você só sabia segurar enxada... Experimente procurar nos cantos escondidos da Praça Central também.',
            en: "Two of Alistair's Cards tucked in your Backpack already, {name}?! And here I thought you could barely hold a hoe... Try checking the hidden corners of Cinzaverde Square as well.",
          },
          nextNodeId: null,
        },
      };
    }
    return {
      bark: {
        id: 'bark',
        speakerId: 'gideon',
        expression: 'sarcastic',
        text: {
          'pt-BR':
            'Então você realmente encontrou uma das 12 Cartas seladas de Alistair, {rookie}? Surpreendente... Mas aposto meu chapéu que ainda falta outra escondida nas sombras desta fazenda.',
          en: "So you really dug up one of Alistair's 12 sealed Cards, {rookie}? Color me impressed... Though I'd bet my hat there's still another hiding in this farm's shadows.",
        },
        nextNodeId: null,
      },
    };
  }

  const dayTips: Array<{ expression: PortraitExpression; text: Record<Language, string> }> = [
    {
      expression: 'neutral',
      text: {
        'pt-BR':
          'Lembre-se da regra de ouro da Primavera: are o solo, plante a semente e regue todo santo dia. Sem água, a raiz dorme.',
        en: 'Remember the golden rule of Spring: till the soil, sow the seed, and water every single day. Without water, the root sleeps.',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR':
          'Colheu safras maduras? Venda na Caixa de Embarque, no balcão da Dona Clara na Praça, ou ofereça como presente para ganhar a confiança dos moradores.',
        en: "Harvested ripe crops? Sell them in the Shipping Box, at Dona Clara's counter in the Square, or offer them as gifts to win the townsfolk's trust.",
      },
    },
    {
      expression: 'sarcastic',
      text: {
        'pt-BR':
          'O Portão Leste logo atrás de mim leva direto à Praça Central de Cinzaverde. Cuidado com os formulários do Prefeito Bartolomeu — mas aceite o pão da Dona Clara.',
        en: "The East Gate right behind me leads straight to Cinzaverde Square. Watch out for Mayor Bartolomeu's forms—but definitely accept Dona Clara's bread.",
      },
    },
  ];

  const picked = dayTips[barkCounter % dayTips.length];
  return {
    bark: {
      id: 'bark',
      speakerId: 'gideon',
      expression: picked.expression,
      text: picked.text,
      nextNodeId: null,
    },
  };
}

/**
 * Dynamic contextual barks for Mayor Bartolomeu Vesper in Cinzaverde Square.
 */
export function buildBartolomeuBark(params: {
  isNight: boolean;
  unlockedCardsCount: number;
  barkCounter: number;
}): Record<string, DialogueNode> {
  const { isNight, unlockedCardsCount, barkCounter } = params;

  if (isNight) {
    return {
      bark: {
        id: 'bark',
        speakerId: 'bartolomeu',
        expression: 'worried',
        text: {
          'pt-BR':
            'Os cinco lampiões de ferro já acenderam na praça... Recomendo voltar logo à fazenda, {commissioner} {name}. O relógio torto da torre nunca traz boa sorte depois da meia-noite.',
          en: 'All five wrought-iron street lamps are already lit in the square... I advise heading back to your farm soon, {commissioner} {name}. The crooked clock tower never bodes well past midnight.',
        },
        nextNodeId: null,
      },
    };
  }

  const lines: Array<{ expression: PortraitExpression; text: Record<Language, string> }> = [
    {
      expression: 'neutral',
      text: {
        'pt-BR':
          'A Prefeitura funciona com precisão de carimbo, {commissioner} {name}! Se encontrar um selo antigo perdido no beco atrás do prédio, devolva-o... ou guarde-o em segredo.',
        en: 'Town Hall runs with stamped precision, {commissioner} {name}! If you happen upon an old lost seal in the alley behind this building, return it... or keep it under wraps.',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR':
          'Confesso entre nós, {name}: nada acalma um prefeito exausto como um Morango de Muro recém-colhido. Pena que dão tanto trabalho para cultivar!',
        en: 'Just between us, {name}: nothing calms an exhausted mayor quite like a freshly picked Wall-Strawberry. Pity they take so much patience to grow!',
      },
    },
    {
      expression: unlockedCardsCount >= 3 ? 'worried' : 'neutral',
      text: {
        'pt-BR':
          unlockedCardsCount >= 3
            ? 'Ouvi dizer que você anda colecionando cartas raras de Alistair Vane, {commissioner} {name}. Tome cuidado — algumas cláusulas antigas ainda têm peso legal em Cinzaverde!'
            : 'Cada dia da Semana Cívica honra um ofício da vila, {commissioner} {name}. Mantenha sua produção ativa e o nome da Fazenda Raiz-Funda voltará aos registros de honra.',
        en:
          unlockedCardsCount >= 3
            ? "Word is you've been collecting Alistair Vane's rare cards, {commissioner} {name}. Tread carefully—some of those old clauses still carry legal weight in Cinzaverde!"
            : 'Each day of the Civic Week honors a local craft, {commissioner} {name}. Keep your harvest steady and Deep-Root Farm will return to the honor rolls.',
      },
    },
  ];

  const picked = lines[barkCounter % lines.length];
  return {
    bark: {
      id: 'bark',
      speakerId: 'bartolomeu',
      expression: picked.expression,
      text: picked.text,
      nextNodeId: null,
    },
  };
}

/**
 * Dynamic contextual barks for Dona Clara Moinho in Cinzaverde Square.
 */
export function buildClaraBark(params: {
  isNight: boolean;
  unlockedCardsCount: number;
  barkCounter: number;
}): Record<string, DialogueNode> {
  const { isNight, unlockedCardsCount, barkCounter } = params;

  if (isNight) {
    return {
      bark: {
        id: 'bark',
        speakerId: 'clara',
        expression: 'happy',
        text: {
          'pt-BR':
            'O forno ainda solta brasas quentinhas nessa bruma noturna, {dear} {name}! Se estiver {tired}, passe no balcão para levar um pão — e não durma tarde demais.',
          en: 'The hearth still glows warmly through this evening mist, {dear} {name}! If you are {tired}, stop by the counter for a loaf—and do not stay up too late.',
        },
        nextNodeId: null,
      },
    };
  }

  const lines: Array<{ expression: PortraitExpression; text: Record<Language, string> }> = [
    {
      expression: 'happy',
      text: {
        'pt-BR':
          'O balcão da padaria está sempre aberto para você, {dear} {name}! Tenho sementes de Primavera fresquinhas e compro suas colheitas na hora por moedas tinindo.',
        en: 'The bakery counter is always open for you, {dear} {name}! I stock fresh Spring seeds and buy your ripe harvests right on the spot for gleaming coins.',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR':
          'Plantei uns vasos de erva-doce nos fundos da padaria, {name}. Às vezes juro que vejo algo brilhando dourado entre as folhas quando chego bem pertinho...',
        en: 'I planted some ash-fennel planters behind the bakery, {name}. Sometimes I swear I spot a faint golden glint among the leaves when I step up real close...',
      },
    },
    {
      expression: unlockedCardsCount >= 4 ? 'happy' : 'neutral',
      text: {
        'pt-BR':
          unlockedCardsCount >= 4
            ? 'Ah, {dear}! Você encontrou até o velho segredo do Fermento de Ouro! Meu avô dizia que Alistair escondia poesia em cada carta.'
            : 'Se algum dia colher Nabo da Bruma ou Erva-Doce de Cinza sobrando, {dear} {name}, eu adoro usar no meu caldo da tarde!',
        en:
          unlockedCardsCount >= 4
            ? 'Oh, {dear}! You even uncovered the old Golden Yeast secret! My grandfather used to say Alistair hid poetry inside every single card.'
            : 'If you ever harvest spare Mist-Turnip or Ash-Fennel, {dear} {name}, I love tossing them into my afternoon stew!',
      },
    },
  ];

  const picked = lines[barkCounter % lines.length];
  return {
    bark: {
      id: 'bark',
      speakerId: 'clara',
      expression: picked.expression,
      text: picked.text,
      nextNodeId: null,
    },
  };
}

/**
 * Specific bilingual reaction dialogue when the player gives a gift to an NPC.
 */
export function buildGiftReactionDialogue(
  npcId: NpcId,
  tier: GiftReactionTier,
  _itemId: ItemId
): Record<string, DialogueNode> {
  // Strictly isolate Gideon so NO other NPC can ever fall through into Gideon's lines!
  if (npcId === 'gideon') {
    if (tier === 'love' || tier === 'like') {
      return {
        gift: {
          id: 'gift',
          speakerId: 'gideon',
          expression: 'happy',
          text: {
            'pt-BR':
              'Um presente vindo direto da terra de Raiz-Funda! Eu não como, mas o cheiro de raiz úmida me traz boas memórias de Alistair. Obrigado, {rookie}.',
            en: "A gift straight from Deep-Root soil! I don't eat, yet the scent of damp roots brings back fond memories of Alistair. Much obliged, {rookie}.",
          },
          nextNodeId: null,
        },
      };
    }
    return {
      gift: {
        id: 'gift',
        speakerId: 'gideon',
        expression: 'sarcastic',
        text: {
          'pt-BR':
            'Um presente para um espantalho de estopa? Heh... Vou pendurar no bolso do casaco como amuleto contra corvos. Valeu a intenção.',
          en: "A gift for a burlap scarecrow? Heh... I'll tuck it in my coat pocket as a charm against crows. Appreciate the thought.",
        },
        nextNodeId: null,
      },
    };
  }

  if (npcId === 'clara') {
    if (tier === 'love') {
      return {
        gift: {
          id: 'gift',
          speakerId: 'clara',
          expression: 'happy',
          text: {
            'pt-BR':
              'Ah, meu coração, {dear} {name}!! Você trouxe algo que eu amo tanto para compartilharmos?! Que gesto mais bonito — nunca vou esquecer!',
            en: 'Oh, bless my heart, {dear} {name}!! You brought something I love so much for us to share?! What a deeply thoughtful gesture—I will treasure this!',
          },
          nextNodeId: null,
        },
      };
    }
    if (tier === 'like') {
      return {
        gift: {
          id: 'gift',
          speakerId: 'clara',
          expression: 'happy',
          text: {
            'pt-BR':
              'Que perfume maravilhoso, {dear} {name}! Fresquinho da sua fazenda! Vai ficar divino na fornada de hoje, muito obrigada!',
            en: "What a wonderful aroma, {dear} {name}! Fresh straight from your farm! This will be divine in today's bake—thank you so much!",
          },
          nextNodeId: null,
        },
      };
    }
    return {
      gift: {
        id: 'gift',
        speakerId: 'clara',
        expression: 'neutral',
        text: {
          'pt-BR':
            'Ora, que gentileza sua se lembrar da velha Clara, {dear}! Vou guardar com carinho na despensa da padaria.',
          en: 'Well, how thoughtful of you to remember old Clara, {dear}! I will tuck this away fondly in the bakery pantry.',
        },
        nextNodeId: null,
      },
    };
  }

  if (npcId === 'bartolomeu') {
    if (tier === 'love') {
      return {
        gift: {
          id: 'gift',
          speakerId: 'bartolomeu',
          expression: 'happy',
          text: {
            'pt-BR':
              'Por todos os selos do arquivo, {commissioner} {name} — você descobriu minha maior fraqueza! Esplêndido!',
            en: 'By all the archival seals, {commissioner} {name}—you have uncovered my greatest weakness! Splendid!',
          },
          nextNodeId: null,
        },
      };
    }
    if (tier === 'like') {
      return {
        gift: {
          id: 'gift',
          speakerId: 'bartolomeu',
          expression: 'happy',
          text: {
            'pt-BR':
              'Excelente qualidade! Isso, sim, demonstra senso cívico e bom gosto. Aceito com grande apreço!',
            en: 'Superb quality! Now this demonstrates civic spirit and refined taste. I accept with great appreciation!',
          },
          nextNodeId: null,
        },
      };
    }
    return {
      gift: {
        id: 'gift',
        speakerId: 'bartolomeu',
        expression: 'neutral',
        text: {
          'pt-BR':
            'Hmm... Uma oferenda formal de cortesia. Muito bem, registrarei o gesto com satisfação.',
          en: 'Hmm... A formal courtesy offering. Very well, I shall log the gesture with satisfaction.',
        },
        nextNodeId: null,
      },
    };
  }

  // Every remaining villager uses exclusively their own speakerId and personalized voice!
  const loveLines: Partial<Record<NpcId, Record<Language, string>>> = {
    helena: {
      'pt-BR':
        'Caramba... Você lembrou exatamente do que eu mais adoro! Até a brasa da forja parece mais doce hoje. Obrigada de verdade!',
      en: 'Whoa... You remembered my absolute favorite! Even the forge embers feel sweeter today. Thank you so much!',
    },
    silas: {
      'pt-BR':
        'Fascinante!! Um exemplar impecável de Raiz-Funda! Meu caderno de alquimia — e meu coração — agradecem imensamente.',
      en: 'Fascinating!! A flawless specimen from Deep-Root! My alchemy journal—and my heart—thank you deeply.',
    },
    livia: {
      'pt-BR':
        'Que dádiva mais gentil! Sinto a serenidade da fazenda em cada detalhe. Vou guardar esse gesto em minhas preces e crônicas.',
      en: 'What a gentle gift! I can feel the farm’s peace in every detail. I will treasure this kindness in my chronicles.',
    },
    camila: {
      'pt-BR':
        'Isso sim é combustível de campeã!! Obrigada por trazer algo tão incrível — vou treinar com o dobro de energia hoje!',
      en: 'Now THAT is champion fuel!! Thank you for bringing something so awesome—I’ll train with double the energy today!',
    },
    mateus: {
      'pt-BR':
        'Pelas marés de Cinzaverde, isso tem cheiro de lar! Você sempre sabe exatamente como alegrar meu dia nas docas.',
      en: 'By the tides of Cinzaverde, this smells just like home! You always know how to brighten my day down at the docks.',
    },
    lucas: {
      'pt-BR':
        'Uau, de primeira qualidade!! Se eu colocasse algo assim na vitrine da Loja Geral, a fila dobraria a esquina. Obrigado!',
      en: 'Whoa, first-rate quality!! If I put something like this in the General Store window, folks would line up down the block. Thank you!',
    },
    rafael: {
      'pt-BR':
        'Trabalho honesto e sabor de verdade — exatamente o que um marceneiro precisa depois de lixar carvalho o dia inteiro. Muito obrigado!',
      en: 'Honest craft and true flavor—just what a carpenter needs after sanding oak all day. Thank you kindly!',
    },
    beatriz: {
      'pt-BR':
        'Oh, que primor!! Tem até a paleta perfeita de Cinzaverde! Você acaba de inspirar minha próxima coleção na Alfaiataria!',
      en: 'Oh, how exquisite!! It even matches Cinzaverde’s finest palette! You just inspired my next collection at the Tailor Shop!',
    },
    sofia: {
      'pt-BR':
        'Pelas ondas do cais! Trouxe exatamente o que eu mais amo sentir no vento da praia. Você tem uma estrela marinha no coração!',
      en: 'By the harbor tides! You brought the very thing I love most out on the pier. You have a sailor’s heart of gold!',
    },
    arthur: {
      'pt-BR':
        'Curioso... Raramente alguém acerta tão bem o que aquece um cronista noturno. Guardarei essa lembrança ao lado dos meus manuscritos.',
      en: 'Curious... Rarely does anyone guess so accurately what warms a nocturnal chronicler. I shall keep this beside my manuscripts.',
    },
    tenorio: {
      'pt-BR':
        'Que a luz dos vitrais abençoe suas mãos generosas! Compartilharei essa dádiva com toda a paróquia de Cinzaverde.',
      en: 'May the stained-glass light bless your generous hands! I shall share this kindness across the Cinzaverde parish.',
    },
    maria_helena: {
      'pt-BR':
        'Oh, {dear} {name}! Que perfume divino!! Ervas aromáticas assim dispensam completamente qualquer banho! Vou guardar um galhinho no xale agora mesmo e rezar pela sua colheita!',
      en: 'Oh, {dear} {name}! What a heavenly scent!! Aromatic herbs like these make taking a bath completely unnecessary! I will tuck a sprig right into my shawl and pray for your harvest!',
    },
    bruto: {
      'pt-BR':
        'HAHAHA!! Proteína, vigor e fibra de campeão! Isso sim faz o bigode arrepiar! Obrigado, {name}!',
      en: 'HAHAHA!! Pure champion vigor and grit! Now THAT curls the mustache! Thank you, {name}!',
    },
    valentin: {
      'pt-BR':
        'Magnifique, {name}!! Que cores, que perfume! Você acaba de inspirar minha próxima obra-prima no Ateliê Pincel & Seda!',
      en: 'Magnifique, {name}!! Such color, such grace! You just inspired my next masterpiece at Brush & Silk Atelier!',
    },
    samira: {
      'pt-BR':
        'Ai, meu amorzinho, que babado!! Isso é simplesmente estupendo, {name}! Você sabe mesmo como fazer o Salão Brilho da Bruma reluzir!',
      en: 'Oh, my darling, what a fabulous surprise!! This is simply stupendous, {name}! You truly know how to make Mist Glow Salon sparkle!',
    },
    henrique: {
      'pt-BR':
        'Que gentileza admirável, {name}! Um presente assim renova o ânimo de qualquer médico após um plantão longo na Clínica.',
      en: 'What a thoughtful gesture, {name}! A gift like this lifts any physician’s spirits after a long shift at the Clinic.',
    },
    joselia: {
      'pt-BR':
        'Nossa, {name}, você lembrou de mim com algo tão especial?! Vou dividir lá em casa com o Rildo e os meninos depois do plantão! Muito obrigada, amigo(a)!',
      en: 'Oh my goodness, {name}, you brought me something this special?! I will share it at home with Rildo and the boys after my shift! Thank you so much, my friend!',
    },
    bento: {
      'pt-BR':
        'Pelos lírios da praça, {name}!! Isso me lembra os jardins de quando seu avô Alistair ainda cuidava do vale. Obrigado de coração!',
      en: 'By the square’s lilies, {name}!! This reminds me of the gardens back when your grandfather Alistair tended the valley. Thank you dearly!',
    },
    vespera: {
      'pt-BR':
        'Ooh... sinta a vibração arcana disso, {name}! Você tem verdadeiro faro para os segredos da bruma. Meu caldeirão agradece!',
      en: 'Ooh... feel the arcane hum inside this, {name}! You truly have a gift for the mist’s secrets. My cauldron thanks you!',
    },
    marcos: {
      'pt-BR':
        'Isso sim é material de primeira linha, {name}!! Vai direto pra bancada da Oficina — até me deu novas ideias para as obras do vale!',
      en: 'Now THAT is top-grade material, {name}!! Going straight onto my Workshop bench—it even sparked new ideas for valley builds!',
    },
    shadow_merchant: {
      'pt-BR':
        'Heh... Raro alguém oferecer uma relíquia à altura do mercado oculto. Considere-se um cliente de honra nas sombras, {name}.',
      en: 'Heh... Rare for someone to offer a gift worthy of the hidden market. Consider yourself an honored patron of the shadows, {name}.',
    },
    valdir: {
      'pt-BR':
        'Nossa, {name}!! Isso me acalma a alma na hora... tem cheirinho da casa da minha mãe antes de tudo dar errado na capital. Muito obrigado mesmo!',
      en: 'Whoa, {name}!! That calms my nerves right away... smells just like my mother’s kitchen before everything fell apart in the big city. Thank you so much!',
    },
    otavio_alencar: {
      'pt-BR': 'Que presente de mestre, {name}! Seu avô Alistair teria orgulho de ver sua generosidade!',
      en: 'A craftsman’s gift indeed, {name}! Your grandfather Alistair would be proud of your generosity!',
    },
    cecilia_alencar: {
      'pt-BR': 'Ai que delicadeza, {name}! Vou usar isso na minha melhor receita lá na Casa Alencar!',
      en: 'Oh how thoughtful, {name}! I will use this in my finest recipe back at the Alencar house!',
    },
    marina_alencar: {
      'pt-BR': 'Nossa, {name}!! Preciso fotografar isso antes que a luz mude — você sabe exatamente o que faz meu coração botânico brilhar!',
      en: 'Whoa, {name}!! I need to photograph this before the light shifts—you know exactly what makes my botanist heart glow!',
    },
    pastor_jonas: {
      'pt-BR': 'Deus abençoe a sua generosidade, {name}! Gestos sinceros assim aquecem toda a Igreja e o nosso lar.',
      en: 'Bless your generous heart, {name}! Sincere kindness like this warms both the Church and our home.',
    },
    ester_nogueira: {
      'pt-BR': 'Que maravilha, {name}! Vou mostrar para a turminha amanhã — eles vão amar!',
      en: 'How wonderful, {name}! I will share this with the children tomorrow—they will love it!',
    },
    gabriel_nogueira: {
      'pt-BR': 'Cara, {name}!! Isso aqui já me inspirou um acorde novo no violão — obrigado de verdade!',
      en: 'Wow, {name}!! That just sparked a brand-new guitar melody in my head—thank you truly!',
    },
    vitor_vasconcelos: {
      'pt-BR': 'Hmph... confesso que você tem bom gosto raro, {name}. Aceito com satisfação.',
      en: 'Hmph... I admit you possess rare good taste, {name}. I accept gladly.',
    },
    monica_vasconcelos: {
      'pt-BR': 'Que peça extraordinária, {name}!! Vai direto para minha estante favorita no Largo do Relógio!',
      en: 'What an extraordinary piece, {name}!! Going straight onto my favorite shelf in Clock Square!',
    },
    isabela_vasconcelos: {
      'pt-BR': 'Oh, {name}... isso parece saído das páginas mais belas do meu romance! Obrigada por me entender tão bem.',
      en: 'Oh, {name}... this feels pulled straight from the loveliest chapter of my novel! Thank you for understanding me so well.',
    },
    pedrinho_vasconcelos: {
      'pt-BR': 'EBAAA!! Obrigado, {name}!! Você é o(a) fazendeiro(a) mais legal de Cinzaverde inteira!',
      en: 'YAAAY!! Thank you, {name}!! You are the coolest farmer in all of Cinzaverde!',
    },
    tereza_ferraz: {
      'pt-BR': 'Excelente amostra, {name}! Você tem olho afiado de geólogo — obrigada!',
      en: 'Splendid specimen, {name}! You have a sharp geologist’s eye—thank you!',
    },
    caua_ferraz: {
      'pt-BR': 'Mandou bem demais, {name}!! Vai vir comigo na próxima trilha pela Cachoeira — obrigado de coração!',
      en: 'You nailed it, {name}!! Coming right along on my next Waterfall trail—thank you wholeheartedly!',
    },
    bia_ferraz: {
      'pt-BR': 'Obaaa, {name}!! Que lindinho!! Vou mostrar pros coelhos e pro cachorrinho caramelo!',
      en: 'Yayyy, {name}!! How pretty!! I am going to show the rabbits and the caramel puppy!',
    },
    raimundo_moreira: {
      'pt-BR': 'Aí sim, {name}!! Produto de primeira que até o mar aplaude! Obrigado, meu amigo(a)!',
      en: 'Now that’s the spirit, {name}!! First-rate gift even the sea applauds! Thank you, friend!',
    },
    lucia_moreira: {
      'pt-BR': 'Que bênção, {name}! Obrigada pelo carinho com a nossa família lá no Cais!',
      en: 'What a blessing, {name}! Thank you for treating our Pier family with such warmth!',
    },
    taina_moreira: {
      'pt-BR': 'Incrível, {name}!! Vai direto para a bancada da minha pesquisa marinha — você sempre acerta em cheio!',
      en: 'Incredible, {name}!! Going straight onto my marine research bench—you always hit the mark!',
    },
    rildo_fernandes: {
      'pt-BR': 'Valeu demais, {name}!! Perfeito para acompanhar minhas aulas EAD da Capital! A Josélia vai adorar saber que você passou por aqui.',
      en: 'Thanks a ton, {name}!! Perfect fuel for my remote Capital IT classes! Josélia will be delighted you stopped by.',
    },
    samuel_fernandes: {
      'pt-BR': 'CARAMBA, {name}!! Muitíssimo obrigado!! Com essa energia eu bato o recorde do Pixel & Vapor hoje mesmo!',
      en: 'NO WAY, {name}!! Thanks so much!! With this energy I am smashing the Pixel & Steam high score today!',
    },
    matheus_henrique: {
      'pt-BR': 'Obaa, {name}!! Muito obrigado!! Quando eu for médico vou cuidar direitinho da sua fazenda!',
      en: 'Yay, {name}!! Thank you!! When I become a doctor I will take super good care of your farm!',
    },
  };

  const likeLines: Partial<Record<NpcId, Record<Language, string>>> = {
    bento: {
      'pt-BR': 'Que beleza, {name}! A terra boa de Raiz-Funda sempre entrega coisa boa. Obrigado!',
      en: 'How lovely, {name}! Good Deep-Root soil always yields fine things. Thank you!',
    },
    vespera: {
      'pt-BR': 'Curioso e bem útil para minhas poções noturnas. Agradeço a gentileza, {name}.',
      en: 'Curious and quite useful for my nightly brews. I appreciate the kindness, {name}.',
    },
    marcos: {
      'pt-BR': 'Boa pedida, {name}! Nada como um agrado honesto entre uma reforma e outra na Oficina.',
      en: 'Good pick, {name}! Nothing beats a thoughtful treat between workshop blueprints.',
    },
    shadow_merchant: {
      'pt-BR': 'Hmm... interessante. Tem mais valor do que parece sob a neblina. Obrigado.',
      en: 'Hmm... interesting. Holds more value than meets the eye beneath the mist. Thanks.',
    },
    henrique: {
      'pt-BR': 'Muito obrigado, {name}! Vou guardar aqui no consultório para o intervalo entre consultas.',
      en: 'Thank you kindly, {name}! I will keep this at the clinic for my break between patients.',
    },
    joselia: {
      'pt-BR': 'Oba, que carinho, {name}! Vai alegrar o meu turno inteiro aqui na Clínica!',
      en: 'Yay, how sweet of you, {name}! This will brighten my entire shift at the Clinic!',
    },
    samira: {
      'pt-BR': 'Amei o mimo, {name}! Que bom gosto — vai ficar um luxo aqui no Salão!',
      en: 'Love the treat, {name}! Such fine taste—it will look fabulous in the Salon!',
    },
    valentin: {
      'pt-BR': 'Charme puro, {name}! Um detalhe delicado que combina com meu Ateliê.',
      en: 'Pure charm, {name}! A delicate touch that suits my Atelier.',
    },
    valdir: {
      'pt-BR': 'Olha só, que gentileza, {name}! Pelo menos você não está no bolso do Globo!',
      en: 'Look at that kindness, {name}! At least you are not on Big Globe’s payroll!',
    },
  };

  const neutralLines: Partial<Record<NpcId, Record<Language, string>>> = {
    bento: {
      'pt-BR': 'Obrigado pela lembrança, {name}. Cuide bem das raízes lá na Fazenda!',
      en: 'Thank you for thinking of me, {name}. Take good care of the roots back on the Farm!',
    },
    vespera: {
      'pt-BR': 'Uma oferenda curiosa, {name}. Guardarei na prateleira de ingredientes da cabana.',
      en: 'A curious offering, {name}. I shall set it on my hut’s ingredient shelf.',
    },
    marcos: {
      'pt-BR': 'Valeu, {name}! Quando quiser planejar a próxima obra da Fazenda, é só passar na Oficina.',
      en: 'Thanks, {name}! Whenever you want to plan the next Farm build, just drop by the Workshop.',
    },
    shadow_merchant: {
      'pt-BR': 'Aceito o gesto, viajante. A noite no pântano recompensa quem sabe negociar.',
      en: 'I accept the gesture, traveler. The swamp night rewards those who know how to deal.',
    },
    henrique: {
      'pt-BR': 'Obrigado pelo presente, {name}. Lembre-se de descansar bem e não exagerar no esforço na fazenda.',
      en: 'Thank you for the gift, {name}. Remember to rest well and not overwork yourself on the farm.',
    },
    joselia: {
      'pt-BR': 'Obrigada, {name}! Adoro quando você dá uma passadinha para conversar comigo!',
      en: 'Thank you, {name}! I love when you stop by to chat with me!',
    },
    samira: {
      'pt-BR': 'Obrigada, querido(a) {name}! Passa no Salão quando quiser dar um tapa no visual!',
      en: 'Thank you, darling {name}! Swing by the Salon whenever you want a fresh look!',
    },
    valentin: {
      'pt-BR': 'Obrigado pela gentileza, {name}. Toda visita traz novas cores ao meu dia.',
      en: 'Thank you for the kindness, {name}. Every visit brings fresh colors to my day.',
    },
    valdir: {
      'pt-BR': 'Obrigado, {name}! Vou guardar aqui junto com meus panfletos na igreja.',
      en: 'Thank you, {name}! I will keep this right beside my flyers back at church.',
    },
  };

  if (tier === 'love') {
    return {
      gift: {
        id: 'gift',
        speakerId: npcId,
        expression: 'happy',
        text: loveLines[npcId] ?? {
          'pt-BR': 'Que presente maravilhoso, {name}! Muito obrigado!',
          en: 'What a wonderful gift, {name}! Thank you so much!',
        },
        nextNodeId: null,
      },
    };
  }

  if (tier === 'like') {
    return {
      gift: {
        id: 'gift',
        speakerId: npcId,
        expression: 'happy',
        text: likeLines[npcId] ?? {
          'pt-BR':
            'Que presente ótimo, {name}! Dá para ver o capricho da Fazenda Raiz-Funda nisso aqui. Valeu demais pela lembrança!',
          en: 'What a lovely gift, {name}! You can truly tell the care of Deep-Root Farm in this. Thank you so much for thinking of me!',
        },
        nextNodeId: null,
      },
    };
  }

  if (tier === 'dislike') {
    const dislikeLines: Partial<Record<NpcId, Record<Language, string>>> = {
      maria_helena: {
        'pt-BR':
          'Cruz credo, {name}!! Afaste essa coisa aguada de mim! Você quer me dar friagem nos ossos ou sugerir que eu tome BANHO?! Água demais enfraquece a alma, viu?!',
        en: 'Good heavens, {name}!! Keep that watery thing away from me! Are you trying to chill my bones or hint that I should take a BATH?! Too much water weakens the soul, you know!!',
      },
    };
    return {
      gift: {
        id: 'gift',
        speakerId: npcId,
        expression: 'angry',
        text: dislikeLines[npcId] ?? {
          'pt-BR': 'Hum... obrigado pela intenção, {name}, mas sinceramente não gosto nada disso.',
          en: 'Hmm... thanks for the thought, {name}, though I honestly really dislike this.',
        },
        nextNodeId: null,
      },
    };
  }

  return {
    gift: {
      id: 'gift',
      speakerId: npcId,
      expression: 'neutral',
      text: neutralLines[npcId] ?? {
        'pt-BR':
          'Ei, {name}, obrigado pelo presente! Sempre fico feliz quando você passa por aqui para conversar.',
        en: 'Hey, {name}, thank you for the gift! I am always glad when you stop by to talk.',
      },
      nextNodeId: null,
    },
  };
}

export type RomanceNpcId =
  | 'helena'
  | 'silas'
  | 'livia'
  | 'camila'
  | 'mateus'
  | 'lucas'
  | 'rafael'
  | 'beatriz'
  | 'sofia'
  | 'arthur'
  | 'valentin'
  | 'joselia';

/**
 * Dynamic bilingual barks for all 10 Romanceable Townsfolk across Cinzaverde.
 */
export function buildRomanceNpcBark(
  npcId: RomanceNpcId,
  params: {
    barkCounter: number;
    isDating: boolean;
    isSpouse: boolean;
    hasChild: boolean;
    familyInProgress?: boolean;
    familyProgressDays?: number;
  }
): Record<string, DialogueNode> {
  const { barkCounter, isDating, isSpouse, hasChild, familyInProgress, familyProgressDays } = params;

  if (isSpouse && hasChild) {
    return {
      bark: {
        id: 'bark',
        speakerId: npcId,
        expression: 'happy',
        text: {
          'pt-BR':
            'Nossa casa em Raiz-Funda nunca foi tão iluminada, {name}! Ver a nova geração crescendo no berço em Cinzaverde faz cada manhã valer a pena, {dear}.',
          en: 'Our home at Deep-Root has never felt brighter, {name}! Watching our new generation grow in Cinzaverde makes every single morning shine, {dear}.',
        },
        nextNodeId: null,
      },
    };
  }

  if (isSpouse && familyInProgress) {
    const day = familyProgressDays ?? 0;
    return {
      bark: {
        id: 'bark',
        speakerId: npcId,
        expression: 'happy',
        text: {
          'pt-BR': `Faltam apenas ${Math.max(1, 14 - day)} dias para a chegada do nosso pequeno tesouro, {name}! O Berço de Madeira dentro de casa já está todo arrumado.`,
          en: `Only ${Math.max(1, 14 - day)} days left until our little treasure arrives, {name}! The Wooden Crib inside our house is all tucked and ready.`,
        },
        nextNodeId: null,
      },
    };
  }

  if (isSpouse) {
    return {
      bark: {
        id: 'bark',
        speakerId: npcId,
        expression: 'happy',
        text: {
          'pt-BR':
            'Que bom te encontrar, {dear} {name}! Amanhã cedo preparo seu café especial (+15 Energia). Quando quiser ampliar nossa família, compre o Berço de Madeira com o Rafael na Praça Central!',
          en: 'So lovely seeing you, {dear} {name}! Tomorrow morning I’ll have your special breakfast ready (+15 Energy). Whenever you’re ready to grow our family, buy the Wooden Crib from Rafael in the Square!',
        },
        nextNodeId: null,
      },
    };
  }

  if (isDating) {
    return {
      bark: {
        id: 'bark',
        speakerId: npcId,
        expression: 'happy',
        text: {
          'pt-BR':
            'Só de ver você chegar, {name}, a bruma de Cinzaverde parece sumir. Mal posso esperar pelos nossos próximos passos juntos!',
          en: 'Just seeing you arrive, {name}, makes the mist of Cinzaverde fade away. I can hardly wait for what our future holds together!',
        },
        nextNodeId: null,
      },
    };
  }

  const catalog: Record<
    RomanceNpcId,
    Array<{ expression: PortraitExpression; text: Record<Language, string> }>
  > = {
    helena: [
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Sou Helena Ferro-Frio. Mantenho a forja acesa para que nenhuma enxada ou lampião de Cinzaverde falhe no meio da névoa.',
          en: 'I’m Helena Cold-Iron. I keep this forge burning so no hoe or lantern in Cinzaverde ever fails in the mist.',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Entre uma martelada e outra, nada me conquista mais do que uma boa Geleia de Morango ou pão quentinho da Dona Clara.',
          en: 'Between hammer strikes, nothing wins me over faster than rich Strawberry Jam or a warm loaf from Dona Clara.',
        },
      },
    ],
    silas: [
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Saudações, sou o Dr. Silas Orvalho. Estudo como a bruma da floresta norte transforma as raízes e ervas de Cinzaverde.',
          en: 'Greetings, I am Dr. Silas Dew. I study how the northern forest mist transforms Cinzaverde’s roots and herbs.',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Se colher Erva-Doce de Cinza ou Nabo da Bruma em sua fazenda, adoraria examiná-los — têm propriedades alquímicas fascinantes!',
          en: 'If you ever harvest Ash-Fennel or Mist-Turnips on your farm, I’d love to examine them—their alchemical properties are remarkable!',
        },
      },
    ],
    livia: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Paz e boa colheita! Sou a Irmã Lívia. Cuido das crônicas antigas e das flores de hera aqui perto do Coreto Central.',
          en: 'Peace and a bountiful harvest! I am Sister Livia. I tend the old chronicles and ivy blossoms here beside the Central Gazebo.',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Subindo a rua ao norte você chega à Praça da Igreja. Padre Tenório e a Beata Maria Helena adoram receber visitas!',
          en: 'Follow the northern avenue to reach Church Square. Father Tenório and Devout Maria Helena love receiving visitors!',
        },
      },
    ],
    camila: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'E aí! Sou Camila Ritmo. Finalmente a Academia Ferro & Vigor está a todo vapor! Treinar aqui melhora sua Força, Carisma e Resistência!',
          en: 'Hey there! I’m Camila Rhythm. Iron & Vigor Gym is finally in full swing! Working out here boosts your Strength, Charisma, and Endurance!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Disciplina, fôlego e um bom punhado de Morangos de Muro: é o segredo para encarar qualquer desafio do vale.',
          en: 'Discipline, stamina, and a handful of Wall-Strawberries—that’s the secret to taking on anything in this valley.',
        },
      },
    ],
    mateus: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Salve, {neighbor} {name}! Sou Mateus das Docas. Conserto barcos aqui no Cais da Neblina enquanto a brisa do mar traz histórias distantes.',
          en: 'Ahoy, {neighbor} {name}! I’m Mateus of the Docks. I mend boats here at Mist Pier while the ocean breeze brings distant tales.',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Se quiser se preparar para pescar na maré de Cinzaverde, {name}, dê uma olhada nas varas e iscas da Sofia logo aqui ao lado!',
          en: 'If you want to get ready for fishing the Cinzaverde tides, {name}, check out Sofia’s rods and mist bait right next door!',
        },
      },
    ],
    lucas: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            '{Welcome} à Loja Geral, {name}! Sou Lucas Vento-Sul. Se a mochila estiver ficando apertada, tenho uma Mochila Expandida (+6 slots) esperando por você!',
          en: '{Welcome} to the General Store, {name}! I’m Lucas Southwind. If your satchel feels cramped, I have an Expanded Backpack (+6 slots) ready for you!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Quanto maior seu Carisma na Academia, {name}, melhores os descontos que consigo liberar aqui no balcão!',
          en: 'The higher your Charisma from the Gym, {name}, the sweeter the discounts I can offer right here at the counter!',
        },
      },
    ],
    rafael: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Saudações, {name}! Sou Rafael Lenha-Forte, marceneiro da Praça Central. Tudo o que você comprar aqui vai direto decorar o interior da sua casa!',
          en: 'Greetings, {name}! I’m Rafael Strongwood, carpenter of Central Square. Every piece you buy here decorates the inside of your farmhouse right away!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Entalhei um Berço de Madeira maciça sob encomenda, {name}. Quando pensar em aumentar a família em Raiz-Funda, basta levar para casa!',
          en: 'I carved a solid Wooden Crib by hand, {name}. Whenever you dream of starting a family at Deep-Root, just take it home!',
        },
      },
    ],
    beatriz: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Olá, {dear} {name}! Sou Beatriz Agulha-Dourada, da Alfaiataria. Um novo casaco transforma a postura de qualquer {farmer} em Cinzaverde!',
          en: 'Hello, {dear} {name}! I’m Beatriz Goldneedle, of the Tailor Shop. A sharp new coat transforms any {farmer}’s presence in Cinzaverde!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Sobretudo Gótico, Colete da Feira ou Capa de Navegador — basta experimentar no balcão e você já sai vestindo na hora, {name}!',
          en: 'Gothic Overcoat, Market Vest, or Navigator Cloak—pick one at my counter and wear it out the door immediately, {name}!',
        },
      },
    ],
    sofia: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Brisa boa hoje, né, {name}? Sou Sofia Maré-Alta! Cuido da Loja da Praia e preparo varas de pesca e Iscas de Névoa para quem ama o mar.',
          en: 'Fine breeze today, eh, {name}? I’m Sofia Hightide! I run the Beach Shop and stock fishing rods and Mist Bait for ocean lovers.',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Uma Vara de Fibra faz toda a diferença quando os peixes prateados subirem com a neblina do Cais, {name}!',
          en: 'A Fiber Rod makes all the difference once the silver fish rise with the pier mist, {name}!',
        },
      },
    ],
    arthur: [
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Boa hora, {heir} {name}... Sou Arthur Sombrio, cronista dos arquivos antigos. Passo os dias aqui na Praça da Igreja decifrando páginas perdidas de Alistair.',
          en: 'Good hour, {heir} {name}... I am Arthur Dusk, chronicler of old archives. I spend my days here in Church Square deciphering Alistair’s missing pages.',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Dizem que uma página arrancada de um grimório escorregou para baixo de um dos bancos de pedra mais afastados deste adro, {name}...',
          en: 'They say a torn page from an old grimoire slipped beneath one of the farthest stone benches in this churchyard, {name}...',
        },
      },
    ],
    valentin: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Bonjour, {dear} {name}! Sou Valentin Pincel-Fino, mestre retratista do Ateliê Pincel & Seda. Precisa de um corte novo no Espelho Dourado ou de um traje de gala digno da capital?',
          en: 'Bonjour, {dear} {name}! I am Valentin Fine-Brush of Brush & Silk Atelier. Ready for a fresh hairstyle at my Golden Mirror or gala attire worthy of the capital?',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'A luz esmeralda da bruma sobre Cinzaverde é impossível de copiar com tintas comuns... mas seu rosto aqui no meu ateliê deixa qualquer tela mais viva, {name}.',
          en: 'The emerald glow of Ashgreen mist is impossible to mix with ordinary pigment... yet seeing you in my atelier brings every canvas to life, {name}.',
        },
      },
    ],
    joselia: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Oi, {name}! Sou a Enfermeira Josélia Fernandes. Eu e meu colega Dr. Zenon Arquimedes mantemos a Clínica sempre pronta — somos grandes amigos de profissão! Depois do plantão vou correndo jantar com meu marido Rildo e nossos filhos Samuel e Matheus Henrique.',
          en: 'Hi, {name}! I am Nurse Josélia Fernandes. My colleague Dr. Zenon Arquimedes and I keep the Clinic ready at all hours—we are great professional friends! After my shift I hurry home to dinner with my husband Rildo and our boys Samuel and Matheus Henrique.',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Promete para mim que vai dormir antes da meia-noite, {name}? O pequeno Matheus Henrique já fica imitando minhas broncas de enfermeira lá em casa — cuide bem da saúde!',
          en: 'Promise me you will get to bed before midnight, {name}? Little Matheus Henrique already copies my nurse reminders at home—take good care of your health!',
        },
      },
    ],
  };

  const list = catalog[npcId];
  const picked = list[barkCounter % list.length];
  return {
    bark: {
      id: 'bark',
      speakerId: npcId,
      expression: picked.expression,
      text: picked.text,
      nextNodeId: null,
    },
  };
}

/**
 * Stage 08B — Non-romantic NPCs: Padre Tenório, Beata Maria Helena, and Mestre Bruto Valente.
 */
export function buildChurchOrGymNpcBark(
  npcId: 'tenorio' | 'maria_helena' | 'bruto',
  barkCounter: number
): Record<string, DialogueNode> {
  const catalog: Record<
    'tenorio' | 'maria_helena' | 'bruto',
    Array<{ expression: PortraitExpression; text: Record<Language, string> }>
  > = {
    tenorio: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'A paz esteja com você, {heir} {name}. Sou o Padre Tenório. Esta Capela Antiga guarda orações, vitrais e manuscritos de tempos imemoriais.',
          en: 'Peace be with you, {heir} {name}. I am Father Tenório. This Ancient Chapel shelters prayers, stained glass, and timeless manuscripts.',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Quando o amor florescer em seu lar, {name}, terei imensa alegria em abençoar seu casamento — e sempre há espaço aqui para uma boa ação ou leitura sábia.',
          en: 'When love blooms in your home, {name}, I will gladly bless your marriage—and there is always room here for a charitable deed or wise study.',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Respeito muito o Pastor Jonas lá na Igreja Evangélica, mas minha vocação e meus paroquianos — como a Família Alencar, a Lívia e a Maria Helena — pertencem a esta Capela Católica Antiga.',
          en: 'I hold deep respect for Pastor Jonas over at the Evangelical Church, yet my calling and parishioners—like the Alencar Family, Lívia, and Maria Helena—belong right here in this Ancient Catholic Chapel.',
        },
      },
    ],
    maria_helena: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Ora, que alegria te ver no adro, {dear} {name}! Sou a Beata Maria Helena. Cuido dos lírios da Capela Católica e sei de quase todos os segredos que o vento conta em Cinzaverde!',
          en: 'Oh, what a joy seeing you in the churchyard, {dear} {name}! I’m Devout Maria Helena. I tend the Catholic Chapel lilies and hear almost every secret carried on Cinzaverde’s wind!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Eu não sou de tomar banho todo dia não, {dear} — água demais enfraquece a alma, dá friagem nos ossos e tira a proteção natural da pele! Um galhinho de alecrim ou lavanda no bolso já resolve tudo!',
          en: 'I am not one for daily baths, {dear}—too much water weakens the soul, chills your bones, and strips the skin’s natural shield! A sprig of rosemary or lavender in your pocket solves everything!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Cada qual na sua fé: eu só piso na Capela Católica do Padre Tenório — nunca me verão na igreja do Pastor Jonas! E se quiser ouvir uma pista das Cartas que faltam no álbum, basta pedir!',
          en: 'To each their own congregation: I only set foot inside Father Tenório’s Catholic Chapel—you will never catch me in Pastor Jonas’s church! And if you need a hint for missing Album Cards, just ask!',
        },
      },
    ],
    bruto: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'HA!! {Welcome} à Academia Ferro & Vigor, {name}!! Sou o Mestre Bruto Valente! Aqui forjamos músculos, postura e fôlego dignos de um nome lendário no campo!',
          en: 'HA!! {Welcome} to Iron & Vigor Gym, {name}!! I’m Master Bruto Valente! Here we forge muscle, charm, and stamina worthy of a legendary {farmer}!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Use os Pesos para Força, o Espelho para Carisma e as Cordas para Resistência, {name}! Até 2 treinos por dia — 15 de Energia e 1 hora cada. Sem moleza!!',
          en: 'Hit the Weights for Strength, the Mirror for Charisma, and the Ropes for Endurance, {name}! Up to 2 workouts a day—15 Energy and 1 hour each. No slacking!!',
        },
      },
    ],
  };
  const list = catalog[npcId];
  const picked = list[barkCounter % list.length];
  return {
    bark: {
      id: 'bark',
      speakerId: npcId,
      expression: picked.expression,
      text: picked.text,
      nextNodeId: null,
    },
  };
}

export function buildMarcosBark(
  barkCounter: number,
  activeOrder?: { names: Record<Language, string>; targetLevel: number; queuedCount: number } | null
): Record<string, DialogueNode> {
  if (activeOrder) {
    const extraPt =
      activeOrder.queuedCount > 1
        ? ` Ainda temos mais ${activeOrder.queuedCount - 1} projeto(s) na fila logo em seguida!`
        : '';
    const extraEn =
      activeOrder.queuedCount > 1
        ? ` We also have ${activeOrder.queuedCount - 1} more project(s) queued right after!`
        : '';
    const progressLines: Array<{ expression: PortraitExpression; text: Record<Language, string> }> = [
      {
        expression: 'happy',
        text: {
          'pt-BR': `Obra em andamento: ${activeOrder.names['pt-BR']} — conclusão amanhã às 06:00! Já levantei os andaimes e a sinalização no local.${extraPt}`,
          en: `Construction in progress: ${activeOrder.names.en} — ready tomorrow at 06:00! I already put up scaffolding and warning signs on site.${extraEn}`,
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR': `Fique tranquilo, {name}! Estou trabalhando firme em "${activeOrder.names['pt-BR']}" — amanhã às 06:00 quando você acordar estará tudo pronto e entregue!${extraPt}`,
          en: `Rest easy, {name}! I am hammering away on "${activeOrder.names.en}"—when you wake up tomorrow at 06:00 it will be completely finished!${extraEn}`,
        },
      },
    ];
    const chosen = progressLines[barkCounter % progressLines.length];
    return {
      bark: {
        id: 'bark',
        speakerId: 'marcos',
        expression: chosen.expression,
        text: chosen.text,
        nextNodeId: null,
      },
    };
  }

  const lines: Array<{ expression: PortraitExpression; text: Record<Language, string> }> = [
    {
      expression: 'happy',
      text: {
        'pt-BR':
          'Olá, {name}! Sou o Engenheiro Marcos. Traga madeira, pedra, minérios e ouro da fazenda — transformo qualquer terreno vazio em galinheiro, celeiro, poço ou estaleiro!',
        en: 'Hello, {name}! I am Engineer Marcos. Bring wood, stone, ores, and gold from your farm—I can turn bare ground into a coop, barn, stone well, or river shipyard!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR':
          'Dica de engenheiro: comece construindo o Galinheiro para criar galinhas e patos, depois junte cobre das Minas para erguer o Celeiro e liberar vacas, ovelhas e seu cavalo!',
        en: "Engineer's tip: start by building the Coop to raise chickens and ducks, then gather copper from the Mines to raise the Barn and unlock cows, sheep, and your own horse!",
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR':
          'Se quiser expandir sua Casa da Fazenda com cozinha e quarto extra (+20 Energia Máxima), basta abrir minhas Plantas de Construção na bancada da oficina!',
        en: 'Whenever you want to expand your Farmhouse with a kitchen and nursery (+20 Max Energy), just open my Construction Blueprints at the workshop desk!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR':
          'Aos domingos eu fecho a Oficina e vou direto para a Igreja Evangélica ouvir o Pastor Jonas — e ajudar a consertar os bancos que o Irmão Valdir balança durante os cultos!',
        en: 'On Sundays I close the Workshop and head straight to the Evangelical Church to hear Pastor Jonas—and reinforce the pews Brother Valdir shakes during service!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR':
          'Cada obra contratada ganha andaimes na hora e fica pronta na manhã seguinte às 06:00 em ponto — pontualidade de engenheiro!',
        en: 'Every project you hire gets scaffolding right away and finishes sharp at 06:00 the next morning—engineer’s punctuality!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR':
          'Se você trouxer Blocos de Mármore da Pedreira ao norte, consigo reformar tanto a Fazenda quanto a Torre do Relógio e os Prédios Públicos até o Nível 3!',
        en: 'Bring me Marble Blocks from the northern Quarry and I can renovate both your Farm and the Clock Tower or Civic Buildings all the way to Level 3!',
      },
    },
  ];
  const picked = lines[barkCounter % lines.length];
  return {
    bark: {
      id: 'bark',
      speakerId: 'marcos',
      expression: picked.expression,
      text: picked.text,
      nextNodeId: null,
    },
  };
}

export function buildHeitorBark(
  barkCounter: number,
  donatedCount: number,
  totalSlots: number
): Record<string, DialogueNode> {
  const remaining = Math.max(0, totalSlots - donatedCount);
  const lines: Array<{ expression: PortraitExpression; text: Record<Language, string> }> = [
    {
      expression: 'happy',
      text: {
        'pt-BR': `Bem-vindo ao Museu de Cinzaverde, {name}! Sou o Prof. Heitor, arqueólogo curador. Já catalogamos ${donatedCount} de ${totalSlots} peças do acervo — aproxime-se do balcão sempre que trouxer fósseis ou relíquias!`,
        en: `Welcome to Cinzaverde Museum, {name}! I am Prof. Heitor, resident archaeologist. We have cataloged ${donatedCount} of ${totalSlots} exhibits—step up to the counter whenever you bring fossils or relics!`,
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR':
          'Este esqueleto no centro da galeria foi montado com paciência de ourives. Os ossos mostram que o Vale de Cinzaverde já esteve sob um mar cristalino há milhares de anos!',
        en: 'This skeleton in the center of the gallery was assembled with watchmaker precision. The bones prove Cinzaverde Valley once rested beneath a crystal sea millennia ago!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR':
          'Fique de olho nos pontos de escavação brilhantes pela Fazenda, Bosque e Praia — basta usar a Enxada ali para desenterrar fósseis da bruma e relíquias antigas!',
        en: 'Watch for shimmering dig spots across the Farm, Woods, and Beach—just strike them with your Hoe to unearth mist fossils and ancient relics!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR':
          'Seu avô, Alistair Vane, costumava passar horas comigo comparando mapas antigos das Minas e das Catacumbas. Ele acreditava que o vale inteiro repousa sobre uma rede de túneis esquecidos.',
        en: 'Your grandfather Alistair Vane used to spend hours with me comparing old maps of the Mines and Catacombs. He believed the whole valley sits atop a forgotten network of tunnels.',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR':
          remaining === 0
            ? 'Incrível, {name}! Nosso acervo está 100% completo! Historiadores da Capital já escreveram pedindo para visitar as galerias de Cinzaverde!'
            : `Ainda faltam ${remaining} peças para completarmos todas as vitrines, {name}. Cada doação rende recompensas em ouro, Selos Cívicos e preserva a memória do vale!`,
        en:
          remaining === 0
            ? 'Extraordinary, {name}! Our entire collection is 100% complete! Scholars from the Capital have already written asking to tour Cinzaverde’s galleries!'
            : `Only ${remaining} exhibits left to fill every display case, {name}. Each donation earns gold, Civic Seals, and preserves the valley’s history!`,
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR':
          'Troco muitas anotações com Dona Tereza Ferraz sobre as camadas de mármore da Pedreira e com a Tainá Moreira sobre fósseis marinhos encontrados perto do farol.',
        en: 'I trade frequent field notes with Mrs. Tereza Ferraz on the Quarry marble strata and with Tainá Moreira about marine fossils discovered near the lighthouse.',
      },
    },
    {
      expression: 'worried',
      text: {
        'pt-BR':
          'Confesso uma preocupação: ouvi boatos de que o Mercado Sombrio nos esgotos negocia relíquias históricas. Se encontrar alguma, por favor traga para o Museu, {name}!',
        en: 'I confess one worry: rumors say the Shadow Market in the sewers trades historic relics. If you recover any, please bring them to the Museum, {name}!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR':
          'O pequeno Matheus Henrique e a Bia Ferraz adoram vir ver o esqueleto gigante aqui dentro. Nada me deixa mais feliz do que ver novas gerações se encantando com a ciência!',
        en: 'Little Matheus Henrique and Bia Ferraz love visiting to admire the giant skeleton. Nothing brings me more joy than seeing young minds fall in love with science!',
      },
    },
  ];
  const picked = lines[barkCounter % lines.length];
  return {
    bark: {
      id: 'bark',
      speakerId: 'heitor',
      expression: picked.expression,
      text: picked.text,
      nextNodeId: null,
    },
  };
}

export function buildTenorioCharityDialogue(): Record<string, DialogueNode> {
  return {
    ch_1: {
      id: 'ch_1',
      speakerId: 'tenorio',
      expression: 'happy',
      text: {
        'pt-BR':
          'Você dedicou um momento à caridade e acendeu velas pelos viajantes da bruma, {name}. Que sua Fé (+1) ilumine sempre a Fazenda Raiz-Funda!',
        en: 'You devoted a quiet moment to charity and lit candles for travelers in the mist, {name}. May your Faith (+1) forever brighten Deep-Root Farm!',
      },
      nextNodeId: null,
    },
  };
}

export function buildTenorioStudyDialogue(): Record<string, DialogueNode> {
  return {
    st_1: {
      id: 'st_1',
      speakerId: 'tenorio',
      expression: 'neutral',
      text: {
        'pt-BR':
          'Nos manuscritos antigos do atril, {name}, você decifrou versos sobre a alquimia das raízes e o pacto da névoa. Sua Sabedoria (+1) cresceu hoje!',
        en: 'In the ancient lectern manuscripts, {name}, you deciphered verses on root alchemy and the mist pact. Your Wisdom (+1) grew today!',
      },
      nextNodeId: null,
    },
  };
}

export function buildMariaTaskDialogue(): Record<string, DialogueNode> {
  return {
    mt_1: {
      id: 'mt_1',
      speakerId: 'maria_helena',
      expression: 'happy',
      text: {
        'pt-BR':
          'Muito obrigada por regar os lírios brancos e organizar os bancos de pedra, {dear} {name}! Um coração prestativo fortalece a Fé (+1) e traz sorte ao vale!',
        en: 'Thank you so much for tending the white lilies and tidying the stone benches, {dear} {name}! A helping heart strengthens Faith (+1) and blesses the valley!',
      },
      nextNodeId: null,
    },
  };
}

export function buildMariaCardHintDialogue(
  hintText: Record<Language, string> | null
): Record<string, DialogueNode> {
  if (!hintText) {
    return {
      mh_all: {
        id: 'mh_all',
        speakerId: 'maria_helena',
        expression: 'happy',
        text: {
          'pt-BR':
            'Oh, maravilha, {dear} {name}!! Você já desvendou todas as 12 cartas! Alistair estaria orgulhoso de {poss} {heir}!',
          en: 'Oh, how marvelous, {dear} {name}!! You have already uncovered all 12 cards! Alistair would be so proud of {poss} {heir}!',
        },
        nextNodeId: null,
      },
    };
  }
  return {
    mh_1: {
      id: 'mh_1',
      speakerId: 'maria_helena',
      expression: 'happy',
      text: {
        'pt-BR': `Psiu, {name}... Ouvi um sussurro curioso sobre uma das 12 Cartas: "${hintText['pt-BR']}"`,
        en: `Psst, {name}... I overheard a curious whisper about one of the 12 Cards: "${hintText.en}"`,
      },
      nextNodeId: null,
    },
  };
}

/**
 * Stage 08B — Starts the 14-day Pregnancy / Adoption journey once Married + Wooden Crib owned.
 */
export function buildFamilyStartScene(
  npcId: NpcId,
  mode: 'pregnancy' | 'adoption'
): Record<string, DialogueNode> {
  if (mode === 'adoption') {
    return {
      fs_1: {
        id: 'fs_1',
        speakerId: npcId,
        expression: 'happy',
        text: {
          'pt-BR':
            'O Berço de Madeira está lindo dentro da nossa casa, {dear} {name}! Acabamos de protocolar o pedido junto ao Conselho de Cinzaverde — em 14 dias nosso filho chega ao lar!',
          en: 'The Wooden Crib looks wonderful inside our house, {dear} {name}! We just filed our papers with the Cinzaverde Council—in 14 days our child will come home!',
        },
        nextNodeId: 'fs_2',
      },
      fs_2: {
        id: 'fs_2',
        speakerId: 'tenorio',
        expression: 'happy',
        text: {
          'pt-BR':
            'Que bênção, {name}! Acompanhem a contagem de 14 dias na aba Relações da Mochila. Cada noite de sono aproxima esse dia inesquecível!',
          en: 'What a blessing, {name}! Track the 14-day countdown in the Relationships tab of your Backpack. Every night’s rest brings that unforgettable day closer!',
        },
        nextNodeId: null,
      },
    };
  }

  return {
    fs_1: {
      id: 'fs_1',
      speakerId: npcId,
      expression: 'happy',
      text: {
        'pt-BR':
          'Meu coração está transbordando, {dear} {name}! O Berço de Madeira já está pronto no quarto — nossa família vai crescer! Em 14 dias daremos as boas-vindas ao nosso bebê!',
        en: 'My heart is overflowing, {dear} {name}! The Wooden Crib is ready inside our home—our family is growing! In 14 days we will welcome our baby!',
      },
      nextNodeId: 'fs_2',
    },
    fs_2: {
      id: 'fs_2',
      speakerId: 'clara',
      expression: 'happy',
      text: {
        'pt-BR':
          'Ai, que notícia mais linda em toda Cinzaverde, {dear} {name}!! Acompanhem a evolução dia a dia na aba Relações da Mochila — estarei tricotando sapatinhos até o Dia 14!',
        en: 'Oh, what joyous news across all of Cinzaverde, {dear} {name}!! Track the progress day by day in your Backpack’s Relationships tab—I’ll be knitting booties until Day 14!',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Romantic Dating acceptance dialogue (unlocked at 8 Hearts).
 */
export function buildDatingScene(npcId: NpcId): Record<string, DialogueNode> {
  return {
    date_1: {
      id: 'date_1',
      speakerId: npcId,
      expression: 'happy',
      text: {
        'pt-BR':
          '{name}... você está mesmo falando sério? Eu esperava ouvir isso há tantas estações! Sim — quero muito caminhar ao seu lado!',
        en: '{name}... are you truly asking me that? I have been hoping to hear those words for seasons! Yes—I would love to walk by your side!',
      },
      nextNodeId: 'date_2',
    },
    date_2: {
      id: 'date_2',
      speakerId: npcId,
      expression: 'happy',
      text: {
        'pt-BR':
          'A partir de hoje estamos oficialmente namorando, {dear}! Quando nosso vínculo alcançar 10 corações, estarei pronto para o nosso próximo grande passo em Cinzaverde.',
        en: 'From today on, we are officially dating, {dear}! When our bond reaches 10 hearts, I’ll be ready for our next big step in Cinzaverde.',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Celebratory Wedding ceremony scene with Father Tenório's blessing using `{spouseTitle}` (unlocked at 10 Hearts).
 */
export function buildWeddingScene(npcId: NpcId): Record<string, DialogueNode> {
  const spouseNamePt = NPC_CATALOG[npcId].names['pt-BR'];
  const spouseNameEn = NPC_CATALOG[npcId].names.en;
  return {
    wed_1: {
      id: 'wed_1',
      speakerId: npcId,
      expression: 'happy',
      text: {
        'pt-BR':
          'Sim, {name}!! Mil vezes sim! Meu coração já pertencia à Fazenda Raiz-Funda desde o dia em que nos conhecemos!',
        en: 'Yes, {name}!! A thousand times yes! My heart has belonged to Deep-Root Farm since the very day we met!',
      },
      nextNodeId: 'wed_2',
    },
    wed_2: {
      id: 'wed_2',
      speakerId: 'tenorio',
      expression: 'happy',
      text: {
        'pt-BR': `Sob os vitrais da Capela Antiga e a luz de Cinzaverde, eu abençoo esta união! {name}, agora como {spouseTitle} de ${spouseNamePt}, que o amor e a paz guardem o lar de vocês para sempre!`,
        en: `Beneath the stained glass of the Ancient Chapel and Cinzaverde's light, I bless this union! {name}, now as ${spouseNameEn}'s {spouseTitle}, may love and peace guard your home forever!`,
      },
      nextNodeId: 'wed_3',
    },
    wed_3: {
      id: 'wed_3',
      speakerId: 'bartolomeu',
      expression: 'happy',
      text: {
        'pt-BR': `E sob o Selo Oficial da Prefeitura, registro em livro de ouro o casamento de {commissioner} {name}, {heir} de Raiz-Funda, e ${spouseNamePt}!`,
        en: `And under the Official Town Seal, I record in the golden ledger the marriage of {commissioner} {name}, {heir} of Deep-Root, and ${spouseNameEn}!`,
      },
      nextNodeId: 'wed_4',
    },
    wed_4: {
      id: 'wed_4',
      speakerId: 'clara',
      expression: 'happy',
      text: {
        'pt-BR':
          'Viva os recém-casados!! {Dear} {name}, assei um bolo de morango especial para toda a praça celebrar! Que o lar de vocês transborde carinho e fartura!',
        en: 'Cheers to the newlyweds!! {Dear} {name}, I baked a grand strawberry cake for the entire square to celebrate! May your home overflow with warmth and joy!',
      },
      nextNodeId: 'wed_5',
    },
    wed_5: {
      id: 'wed_5',
      speakerId: npcId,
      expression: 'happy',
      text: {
        'pt-BR':
          'Prometo cuidar de você todas as manhãs com um café reforçado (+15 Energia ao acordar), {dear} {name}. E quando quiser iniciar nossa família, compre o Berço de Madeira com o Rafael!',
        en: 'I promise to look after you every morning with a hearty breakfast (+15 Energy upon waking), {dear} {name}. And whenever you wish to start our family, buy the Wooden Crib from Rafael!',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Stage 08A — "Nova Geração em Cinzaverde" Family / Adoption Quest Scene.
 * Honors inclusive adoption certificate ceremony for gender === 'other', and warm family celebration for all.
 */
export function buildFamilyQuestScene(
  npcId: NpcId,
  playerGender: GenderId
): Record<string, DialogueNode> {
  if (playerGender === 'other') {
    return {
      fam_1: {
        id: 'fam_1',
        speakerId: npcId,
        expression: 'happy',
        text: {
          'pt-BR':
            'O quarto está pronto e o berço ficou lindo, {dear} {name}... Hoje o Conselho de Cinzaverde finalizou o nosso processo de adoção! Vamos receber o certificado juntos!',
          en: 'The nursery is ready and the crib looks wonderful, {dear} {name}... Today the Cinzaverde Council finalized our adoption process! Let’s receive the certificate together!',
        },
        nextNodeId: 'fam_2',
      },
      fam_2: {
        id: 'fam_2',
        speakerId: 'bartolomeu',
        expression: 'happy',
        text: {
          'pt-BR':
            'Com enorme honra e o carimbo dourado da Prefeitura, entrego a {commissioner} {name} e sua família o Certificado Oficial de Adoção de Cinzaverde! Que a nova geração floresça sob o teto de Raiz-Funda!',
          en: 'With the highest honor and Town Hall’s golden seal, I present {commissioner} {name} and family the Official Cinzaverde Adoption Certificate! May the new generation flourish beneath Deep-Root’s roof!',
        },
        nextNodeId: 'fam_3',
      },
      fam_3: {
        id: 'fam_3',
        speakerId: npcId,
        expression: 'happy',
        text: {
          'pt-BR':
            'Boas-vindas ao lar, pequeno tesouro! Olha só, {name}: a vila inteira celebrou nossa família com um fundo cívico de apoio (+500 Ouro, +2 Selos Cívicos e +10 Energia Máxima permanente)!',
          en: 'Welcome home, little treasure! Look, {name}: the whole village celebrated our family with a civic family grant (+500 Gold, +2 Civic Seals, and permanent +10 Max Energy)!',
        },
        nextNodeId: null,
      },
    };
  }

  return {
    fam_1: {
      id: 'fam_1',
      speakerId: npcId,
      expression: 'happy',
      text: {
        'pt-BR':
          'O berço já está pronto e nossa casa nunca esteve tão acolhedora, {dear} {name}! Hoje damos as boas-vindas ao mais novo membro da nossa família em Raiz-Funda!',
        en: 'The crib is ready and our home has never felt warmer, {dear} {name}! Today we welcome the newest member of our family at Deep-Root Farm!',
      },
      nextNodeId: 'fam_2',
    },
    fam_2: {
      id: 'fam_2',
      speakerId: 'clara',
      expression: 'happy',
      text: {
        'pt-BR':
          'Oh, que bênção maravilhosa para Cinzaverde, {dear} {name}! Toda a praça se reuniu para presentear a nova geração da Fazenda Raiz-Funda!',
        en: 'Oh, what a wonderful blessing for Cinzaverde, {dear} {name}! The whole square pitched in to celebrate Deep-Root Farm’s new generation!',
      },
      nextNodeId: 'fam_3',
    },
    fam_3: {
      id: 'fam_3',
      speakerId: npcId,
      expression: 'happy',
      text: {
        'pt-BR':
          'Nosso lar está completo, {name}! A Prefeitura concedeu o benefício de família (+500 Ouro, +2 Selos Cívicos) e nossa alegria aumentou sua Energia Máxima em +10 para sempre!',
        en: 'Our home is complete, {name}! Town Hall awarded a family charter (+500 Gold, +2 Civic Seals) and our joy permanently boosted your Max Energy by +10!',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Scene 03 — "O Segredo da Cripta de Alistair" / "The Secret of Alistair's Crypt"
 * Gideon explains the Municipal Catacombs exclusively entered through Alistair's Crypt in the Graveyard.
 */
export function buildBarnScene03Nodes(): Record<string, DialogueNode> {
  return {
    barn3_1: {
      id: 'barn3_1',
      speakerId: 'gideon',
      expression: 'dark',
      text: {
        'pt-BR':
          'Espere aí, {heir} {name}... Eu sabia que um dia você alcançaria o selo esmeralda da Cripta de Alistair no Cemitério.',
        en: "Hold on there, {heir} {name}... I knew one day you would reach the emerald seal of Alistair's Crypt up at the Cemetery.",
      },
      nextNodeId: 'barn3_2',
    },
    barn3_2: {
      id: 'barn3_2',
      speakerId: 'gideon',
      expression: 'worried',
      text: {
        'pt-BR':
          'A Cripta de Alistair guarda a entrada oficial para as Catacumbas Municipais — os túneis antigos selados por seu avô quando a Bruma subiu das profundezas.',
        en: "Alistair's Crypt guards the sole entrance to the Municipal Catacombs—the ancient tunnels your grandfather sealed when the Mist rose from below.",
      },
      nextNodeId: 'barn3_3',
    },
    barn3_3: {
      id: 'barn3_3',
      speakerId: 'gideon',
      expression: 'neutral',
      reward: { itemId: 'iron_pickaxe', quantity: 1 },
      text: {
        'pt-BR':
          'Lá embaixo e nas Minas há minérios raros de Cobre, Ferro, Ouro e Obsidiana... além das cartas seladas nas profundezas. Mantenha sua Picareta de Ferro sempre afiada, {name}.',
        en: 'Down in the depths and Mines lie rare Copper, Iron, Gold, and Obsidian... along with sealed Cards. Keep your Iron Pickaxe sharp, {name}.',
      },
      nextNodeId: 'barn3_4',
    },
    barn3_4: {
      id: 'barn3_4',
      speakerId: 'gideon',
      expression: 'dark',
      reward: { itemId: 'rusty_sword', quantity: 1 },
      text: {
        'pt-BR':
          'E mantenha sua espada por perto, {rookie}. Ceifadores da Bruma patrulham a cripta, e nas Minas há criaturas ainda mais ferozes. Leve comida para curar sua Vida!',
        en: 'And keep your blade close, {rookie}. Mist Reapers patrol the crypt, and even fiercer foes lurk in the Mines. Pack food to restore your Health!',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Legendary 100/100 Legend Cards Event at Alistair's Crypt.
 * Triggered when the player brings all 100 Legend Cards to Alistair's Crypt (Graveyard or Tomb).
 */
export function buildAlistairCrypt100CutsceneDialogue(
  alreadyClaimed: boolean
): Record<string, DialogueNode> {
  if (alreadyClaimed) {
    return {
      crypt100_revisit_1: {
        id: 'crypt100_revisit_1',
        speakerId: 'gideon',
        expression: 'happy',
        speakerNameOverride: {
          'pt-BR': 'Eco de Alistair Vane',
          en: 'Echo of Alistair Vane',
        },
        text: {
          'pt-BR':
            'As 100 Cartas da Lenda brilham em harmonia sobre o altar da Cripta. O Pacto Eterno de Cinzaverde permanece selado em seu nome, {heir} {name}.',
          en: 'All 100 Legend Cards shimmer in harmony above the Crypt altar. The Eternal Pact of Cinzaverde remains sealed in your name, {heir} {name}.',
        },
        nextNodeId: null,
      },
    };
  }

  return {
    crypt100_1: {
      id: 'crypt100_1',
      speakerId: 'gideon',
      expression: 'happy',
      text: {
        'pt-BR':
          'Pelas minhas palhas e botões... Todas as 100 Cartas da Lenda estão vibrando juntas na sua mochila, {name}! Os selos da Cripta de Alistair acabam de despertar!',
        en: "By my straw and buttons... All 100 Legend Cards are resonating together in your pack, {name}! The seals of Alistair's Crypt have just awakened!",
      },
      nextNodeId: 'crypt100_2',
    },
    crypt100_2: {
      id: 'crypt100_2',
      speakerId: 'gideon',
      expression: 'dark',
      speakerNameOverride: {
        'pt-BR': 'Eco de Alistair Vane',
        en: 'Echo of Alistair Vane',
      },
      text: {
        'pt-BR':
          '"{name}... {heir} da Fazenda Raiz-Funda. Você reuniu todas as 100 memórias que eu espalhei pelo vale — das raízes da fazenda às profundezas da Bruma."',
        en: '"{name}... {heir} of Deep-Root Farm. You gathered all 100 memories I scattered across the valley—from the farm roots to the depths of the Mist."',
      },
      nextNodeId: 'crypt100_3',
    },
    crypt100_3: {
      id: 'crypt100_3',
      speakerId: 'gideon',
      expression: 'happy',
      speakerNameOverride: {
        'pt-BR': 'Eco de Alistair Vane',
        en: 'Echo of Alistair Vane',
      },
      text: {
        'pt-BR':
          '"Com o Grimório das 100 Lendas completo, eu libero o Tesouro da Cripta e a Bênção do Pacto Eterno: +5.000 Ouro, +10 Selos Cívicos, +50 Energia Máxima, 3 Sementes da Flor do Pacto Eterno, 2 Obsidiana e 2 Essências de Bruma!"',
        en: '"With the Grimoire of 100 Legends complete, I unlock the Crypt Treasury and the Eternal Pact Blessing: +5,000 Gold, +10 Civic Seals, +50 Max Energy, 3 Eternal Pact Flower Seeds, 2 Obsidian, and 2 Mist Essence!"',
      },
      nextNodeId: 'crypt100_4',
    },
    crypt100_4: {
      id: 'crypt100_4',
      speakerId: 'gideon',
      expression: 'happy',
      text: {
        'pt-BR':
          'O selo dourado da Cripta se abriu de par em par diante de você, {name}! A verdadeira lenda de Cinzaverde agora leva o seu nome.',
        en: 'The golden seal of the Crypt has swung wide open before you, {name}! The true legend of Cinzaverde now bears your name.',
      },
      nextNodeId: null,
    },
  };
}

export class DialogueManager {
  private active = false;
  private scriptId: string | null = null;
  private nodes: Record<string, DialogueNode> = {};
  private currentNodeId: string | null = null;
  private revealedFloat = 0;
  private selectedChoiceIndex = 0;
  private blipCooldown = 0;
  private rewardedNodes = new Set<string>();

  private readonly CHARS_PER_SEC = 46;

  public isActive(): boolean {
    return this.active;
  }

  public start(
    scriptId: string,
    nodes: Record<string, DialogueNode>,
    startNodeId: string,
    callbacks: DialogueCallbacks
  ): void {
    const startNode = nodes[startNodeId];
    if (!startNode) return;

    this.active = true;
    this.scriptId = scriptId;
    this.nodes = nodes;
    this.currentNodeId = startNodeId;
    this.revealedFloat = 0;
    this.selectedChoiceIndex = 0;
    this.blipCooldown = 0;
    this.rewardedNodes.clear();

    this.triggerNodeRewardIfNeeded(startNode, callbacks);
  }

  private triggerNodeRewardIfNeeded(node: DialogueNode, callbacks: DialogueCallbacks): void {
    if (node.reward && !this.rewardedNodes.has(node.id)) {
      this.rewardedNodes.add(node.id);
      callbacks.onReward(node.reward);
    }
  }

  public update(dt: number, player: PlayerIdentityContext, callbacks: DialogueCallbacks): void {
    if (!this.active || !this.currentNodeId) return;
    const node = this.nodes[this.currentNodeId];
    if (!node) return;

    const fullLen = formatDialogue(node.text[player.language], player).length;
    if (this.revealedFloat < fullLen) {
      const prevInt = Math.floor(this.revealedFloat);
      this.revealedFloat = Math.min(fullLen, this.revealedFloat + dt * this.CHARS_PER_SEC);
      const nextInt = Math.floor(this.revealedFloat);

      this.blipCooldown -= dt;
      if (nextInt > prevInt && this.blipCooldown <= 0) {
        this.blipCooldown = 0.065;
        callbacks.onTypeBlip?.();
      }
    }
  }

  public moveChoice(delta: number): boolean {
    if (!this.active || !this.currentNodeId) return false;
    const node = this.nodes[this.currentNodeId];
    if (!node || !node.choices || node.choices.length === 0) return false;

    const len = node.choices.length;
    const next = (((this.selectedChoiceIndex + delta) % len) + len) % len;
    if (next === this.selectedChoiceIndex) return false;
    this.selectedChoiceIndex = next;
    return true;
  }

  public setSelectedChoice(index: number): boolean {
    if (!this.active || !this.currentNodeId) return false;
    const node = this.nodes[this.currentNodeId];
    if (!node || !node.choices || index < 0 || index >= node.choices.length) return false;
    if (this.selectedChoiceIndex === index) return false;
    this.selectedChoiceIndex = index;
    return true;
  }

  public advanceOrSelect(
    player: PlayerIdentityContext,
    callbacks: DialogueCallbacks,
    explicitChoiceIndex?: number
  ): 'completed_line' | 'advanced' | 'closed' {
    if (!this.active || !this.currentNodeId) return 'closed';
    const node = this.nodes[this.currentNodeId];
    if (!node) {
      this.close(callbacks);
      return 'closed';
    }

    const fullLen = formatDialogue(node.text[player.language], player).length;
    if (this.revealedFloat < fullLen) {
      this.revealedFloat = fullLen;
      return 'completed_line';
    }

    if (node.choices && node.choices.length > 0) {
      const idx =
        explicitChoiceIndex !== undefined ? explicitChoiceIndex : this.selectedChoiceIndex;
      const choice = node.choices[idx] ?? node.choices[0];
      if (choice.affinityDelta) {
        callbacks.onAffinityChange(choice.affinityDelta.npcId, choice.affinityDelta.amount);
      }
      if (choice.affinityDeltas) {
        for (const entry of choice.affinityDeltas) {
          callbacks.onAffinityChange(entry.npcId, entry.amount);
        }
      }
      if (choice.reputationDelta) {
        callbacks.onReputationChange(choice.reputationDelta.kind, choice.reputationDelta.amount);
      }
      if (typeof choice.moralityDelta === 'number' && choice.moralityDelta !== 0) {
        callbacks.onMoralityChange?.(choice.moralityDelta);
      } else if (choice.archetype === 'sarcastic') {
        callbacks.onMoralityChange?.(5);
      } else if (choice.archetype === 'empathetic') {
        callbacks.onMoralityChange?.(-3);
      }
      if (choice.customActionId) {
        callbacks.onCustomAction?.(choice.customActionId);
        if (!this.active) return 'closed';
      }
      this.transitionTo(choice.nextNodeId, callbacks);
      return this.active ? 'advanced' : 'closed';
    }

    if (node.nextNodeId) {
      this.transitionTo(node.nextNodeId, callbacks);
      return this.active ? 'advanced' : 'closed';
    }

    this.close(callbacks);
    return 'closed';
  }

  private transitionTo(nextNodeId: string, callbacks: DialogueCallbacks): void {
    const nextNode = this.nodes[nextNodeId];
    if (!nextNode) {
      this.close(callbacks);
      return;
    }
    this.currentNodeId = nextNodeId;
    this.revealedFloat = 0;
    this.selectedChoiceIndex = 0;
    this.blipCooldown = 0;
    this.triggerNodeRewardIfNeeded(nextNode, callbacks);
  }

  public cancel(): void {
    this.active = false;
    this.scriptId = null;
    this.currentNodeId = null;
    this.nodes = {};
    this.revealedFloat = 0;
    this.selectedChoiceIndex = 0;
  }

  private close(callbacks: DialogueCallbacks): void {
    const finishedId = this.scriptId;
    this.active = false;
    this.scriptId = null;
    this.currentNodeId = null;
    this.nodes = {};
    this.revealedFloat = 0;
    this.selectedChoiceIndex = 0;
    if (finishedId) {
      callbacks.onScriptComplete(finishedId);
    }
  }

  public getSnapshot(player: PlayerIdentityContext): DialogueSnapshot | null {
    if (!this.active || !this.currentNodeId) return null;
    const node = this.nodes[this.currentNodeId];
    if (!node) return null;

    const fullText = formatDialogue(node.text[player.language], player);
    const revealedCount = Math.min(fullText.length, Math.floor(this.revealedFloat));
    const isLineComplete = revealedCount >= fullText.length;

    return {
      active: true,
      scriptId: this.scriptId,
      speakerId: node.speakerId,
      speakerNameOverride: node.speakerNameOverride
        ? node.speakerNameOverride[player.language]
        : undefined,
      expression: node.expression,
      fullText,
      visibleText: fullText.slice(0, revealedCount),
      isLineComplete,
      choices: (node.choices ?? []).map((c, idx) => ({
        index: idx,
        archetype: c.archetype,
        text: formatDialogue(c.text[player.language], player),
      })),
      selectedChoiceIndex: this.selectedChoiceIndex,
    };
  }
}

export function buildCitizenDialogueNodes(
  speakerId: NpcId,
  names: Record<Language, string>,
  line: Record<Language, string>
): Record<string, DialogueNode> {
  return {
    citizen_line: {
      id: 'citizen_line',
      speakerId,
      speakerNameOverride: names,
      expression: 'happy',
      text: line,
      nextNodeId: null,
    },
  };
}

export function buildCryptLoreDialogue(
  unlockedCount: number,
  nextHint: Record<Language, string> | null
): Record<string, DialogueNode> {
  const hintPt = nextHint
    ? `Um sussurro gravado na pedra indica a próxima Carta perdida: "${nextHint['pt-BR']}"`
    : 'Todas as 100 Cartas de Alistair foram reunidas! O Pacto da Raiz-Funda brilha em plenitude sobre Cinzaverde.';
  const hintEn = nextHint
    ? `An inscription whispered in stone hints at your next missing Card: "${nextHint.en}"`
    : 'All 100 of Alistair’s Cards have been reunited! The Deep-Root Pact shines in full glory over Cinzaverde.';

  return {
    crypt_1: {
      id: 'crypt_1',
      speakerId: 'gideon',
      speakerNameOverride: {
        'pt-BR': 'Cripta de Alistair Vane',
        en: "Alistair Vane's Crypt",
      },
      expression: 'dark',
      text: {
        'pt-BR': `"Aqui repousa Alistair Vane, Guardião da Bruma e Fundador da Fazenda Raiz-Funda. A {poss} {heir} {name}: a terra jamais esquece quem cuida de suas raízes." (${unlockedCount}/100 Cartas descobertas)`,
        en: `"Here rests Alistair Vane, Warden of the Mist and Founder of Deep-Root Farm. To {poss} {heir} {name}: the soil never forgets those who tend its roots." (${unlockedCount}/100 Cards discovered)`,
      },
      nextNodeId: 'crypt_2',
    },
    crypt_2: {
      id: 'crypt_2',
      speakerId: 'gideon',
      speakerNameOverride: {
        'pt-BR': 'Inscrição da Linhagem Vane',
        en: 'Vane Lineage Inscription',
      },
      expression: 'neutral',
      text: {
        'pt-BR': hintPt,
        en: hintEn,
      },
      nextNodeId: null,
    },
  };
}

interface TombstoneEpitaphEntry {
  title: Record<Language, string>;
  epitaph: Record<Language, string>;
  story: Record<Language, string>;
}

const GRAVEYARD_EPITAPHS: Record<string, TombstoneEpitaphEntry> = {
  tomb_1: {
    title: {
      'pt-BR': 'Lápide de Clara de Montemor (1842–1911)',
      en: 'Headstone of Clara of Montemor (1842–1911)',
    },
    epitaph: {
      'pt-BR': '"Aqui repousa Clara, primeira padeira de Cinzaverde. Seu fermento aqueceu sete invernos de névoa."',
      en: '"Here rests Clara, Cinzaverde’s first baker. Her hearth warmed seven mist-bound winters."',
    },
    story: {
      'pt-BR': 'A inscrição desgastada lembra que, na Grande Geada de 1889, Clara dividiu todo o trigo da vila para que nenhuma lareira se apagasse.',
      en: 'The weathered stone recalls how, during the Great Frost of 1889, Clara shared the village’s grain so no hearth would go cold.',
    },
  },
  tomb_2: {
    title: {
      'pt-BR': 'Cruz Musgosa do Faroleiro Bento (1856–1924)',
      en: 'Mossy Cross of Keeper Bento (1856–1924)',
    },
    epitaph: {
      'pt-BR': '"Nem a bruma mais espessa apaga quem acende o farol para os que voltam do mar."',
      en: '"Not even the thickest mist can snuff out the one who lights the beacon for sailors coming home."',
    },
    story: {
      'pt-BR': 'Dizem que Bento gravou o mapa das correntes da Praia da Névoa nas pedras do píer antes de encerrar sua vigília.',
      en: 'Locals say Bento carved the tides of Mist Beach into the pier pilings before ending his final watch.',
    },
  },
  tomb_3: {
    title: {
      'pt-BR': 'Obelisco de Mateus, o Escultor (1864–1932)',
      en: 'Obelisk of Mateus the Sculptor (1864–1932)',
    },
    epitaph: {
      'pt-BR': '"Da Pedreira do Norte tirou o mármore; da paciência, a alma das estátuas."',
      en: '"From the Northern Quarry he drew marble; from patience, the soul of every statue."',
    },
    story: {
      'pt-BR': 'Suas mãos talharam os primeiros pilares da Praça Central e o arco de pedra da Igreja de Cinzaverde.',
      en: 'His hands chiseled the first pillars of Central Square and the stone archway of Cinzaverde Church.',
    },
  },
  tomb_4: {
    title: {
      'pt-BR': 'Laje da Família Vasconcelos (1830–1919)',
      en: 'Vasconcelos Family Slab (1830–1919)',
    },
    epitaph: {
      'pt-BR': '"Juntos plantaram os primeiros pomares de maçã e lavanda no vale silencioso."',
      en: '"Together they planted the first apple and lavender orchards in the quiet valley."',
    },
    story: {
      'pt-BR': 'Na borda da laje há ramos de lavanda entalhados — ainda hoje florescem lavandas cinzas ao redor do muro.',
      en: 'Carved lavender sprigs line the slab’s border—to this day, grey lavender blooms along the stone wall.',
    },
  },
  tomb_5: {
    title: {
      'pt-BR': 'Lápide de Elvira, a Herborista (1871–1946)',
      en: 'Headstone of Elvira the Herbalist (1871–1946)',
    },
    epitaph: {
      'pt-BR': '"Cada raiz do Bosque Sussurrante guarda um remédio para quem sabe ouvir."',
      en: '"Every root in the Whispering Woods holds a remedy for those who know how to listen."',
    },
    story: {
      'pt-BR': 'Foi Elvira quem ensinou ao jovem Dr. Silas onde colhem-se cogumelos fósforo sob a lua minguante.',
      en: 'Elvira was the one who taught young Dr. Silas where phosphor mushrooms grow beneath the waning moon.',
    },
  },
  tomb_6: {
    title: {
      'pt-BR': 'Monólito de Henrique, o Sino-Mestre (1848–1918)',
      en: 'Monolith of Henrique the Bell-Master (1848–1918)',
    },
    epitaph: {
      'pt-BR': '"Quando o sino da capela toca ao crepúsculo, o vale lembra que nunca está sozinho."',
      en: '"When the chapel bell tolls at twilight, the valley remembers it is never alone."',
    },
    story: {
      'pt-BR': 'Mesmo em noites de tempestade, o badalo fundido por Henrique ecoava da Igreja até a Fazenda Raiz-Funda.',
      en: 'Even on stormy nights, the bronze bell Henrique cast echoed from the Church all the way to Deep-Root Farm.',
    },
  },
  tomb_7: {
    title: {
      'pt-BR': 'Cruz de Isabela, Cronista do Vale (1880–1955)',
      en: 'Cross of Isabela, Valley Chronicler (1880–1955)',
    },
    epitaph: {
      'pt-BR': '"As histórias que não escrevemos se dissolvem na neblina; as que guardamos tornam-se lar."',
      en: '"Stories unwritten dissolve into the fog; those we preserve become our home."',
    },
    story: {
      'pt-BR': 'Seus cadernos deram origem ao acervo do Museu de Cinzaverde e às primeiras anotações sobre as Cartas de Alistair.',
      en: 'Her notebooks founded the Cinzaverde Museum archives and the earliest notes on Alistair’s Cards.',
    },
  },
  tomb_8: {
    title: {
      'pt-BR': 'Obelisco do Guardião Desconhecido',
      en: 'Obelisk of the Unknown Warden',
    },
    epitaph: {
      'pt-BR': '"Sem nome na pedra, mas lembrado pelas rosas noturnas que nunca murcham aqui."',
      en: '"Nameless in stone, yet remembered by the night roses that never wither beside it."',
    },
    story: {
      'pt-BR': 'Segundo as lendas antigas, este viajante ajudou Alistair Vane a selar as catacumbas antes da primeira névoa descer.',
      en: 'Old tales say this traveler helped Alistair Vane seal the catacombs before the first mist descended.',
    },
  },
};

export function buildGraveyardTombstoneDialogue(
  tombId: string,
  restored: boolean,
  canRestore: boolean
): Record<string, DialogueNode> {
  const entry = GRAVEYARD_EPITAPHS[tombId] ?? GRAVEYARD_EPITAPHS.tomb_1;

  if (restored) {
    return {
      tomb_1: {
        id: 'tomb_1',
        speakerId: 'gideon',
        speakerNameOverride: entry.title,
        expression: 'neutral',
        text: {
          'pt-BR': `${entry.epitaph['pt-BR']}\n\n${entry.story['pt-BR']}`,
          en: `${entry.epitaph.en}\n\n${entry.story.en}`,
        },
        nextNodeId: 'tomb_restored_note',
      },
      tomb_restored_note: {
        id: 'tomb_restored_note',
        speakerId: 'gideon',
        speakerNameOverride: entry.title,
        expression: 'happy',
        text: {
          'pt-BR': 'Velas acesas e flores frescas iluminam suavemente a pedra restaurada. Uma paz serena repousa sobre este túmulo.',
          en: 'Lit vigil candles and fresh blooms softly illuminate the restored stone. A gentle peace rests over this grave.',
        },
        nextNodeId: null,
      },
    };
  }

  return {
    tomb_1: {
      id: 'tomb_1',
      speakerId: 'gideon',
      speakerNameOverride: entry.title,
      expression: 'neutral',
      text: {
        'pt-BR': `${entry.epitaph['pt-BR']}\n\n${entry.story['pt-BR']}`,
        en: `${entry.epitaph.en}\n\n${entry.story.en}`,
      },
      choices: [
        {
          archetype: 'empathetic',
          text: canRestore
            ? {
                'pt-BR': '🕯️ Restaurar lápide (1 Pedra + 1 Flor)',
                en: '🕯️ Restore tombstone (1 Stone + 1 Flower)',
              }
            : {
                'pt-BR': '🕯️ Restaurar lápide (requer 1 Pedra + 1 Flor)',
                en: '🕯️ Restore tombstone (requires 1 Stone + 1 Flower)',
              },
          customActionId: `restore_tomb:${tombId}`,
          nextNodeId: 'tomb_after_restore',
        },
        {
          archetype: 'pragmatic',
          text: {
            'pt-BR': 'Prestar respeito em silêncio',
            en: 'Pay quiet respects',
          },
          nextNodeId: 'tomb_silent',
        },
      ],
    },
    tomb_after_restore: {
      id: 'tomb_after_restore',
      speakerId: 'gideon',
      speakerNameOverride: entry.title,
      expression: canRestore ? 'happy' : 'neutral',
      text: canRestore
        ? {
            'pt-BR': 'Você limpa o musgo, ajusta a pedra rachada e deposita flores ao lado das velas de vigília. A memória do vale brilha novamente.',
            en: 'You clear away the moss, mend the cracked stone, and lay fresh blooms beside the vigil candles. The valley’s memory shines anew.',
          }
        : {
            'pt-BR': 'A pedra precisa de cuidados... Traga 1 Pedra e 1 Flor colhida quando quiser restaurá-la.',
            en: 'The stone still needs mending... Bring 1 Stone and 1 harvested Flower whenever you wish to restore it.',
          },
      nextNodeId: null,
    },
    tomb_silent: {
      id: 'tomb_silent',
      speakerId: 'gideon',
      speakerNameOverride: entry.title,
      expression: 'neutral',
      text: {
        'pt-BR': 'O vento frio do cemitério sussurra entre os ciprestes enquanto você inclina a cabeça em respeito.',
        en: 'The cool graveyard breeze whispers through the cypresses as you bow your head in quiet respect.',
      },
      nextNodeId: null,
    },
  };
}

export function buildWaterfallDateDialogue(partnerId: NpcId): Record<string, DialogueNode> {
  return {
    wf_1: {
      id: 'wf_1',
      speakerId: partnerId,
      expression: 'happy',
      text: {
        'pt-BR':
          'Que lugar mágico, {dear} {name}... O som da Cachoeira Escondida e o perfume dos Lírios da Bruma fazem o mundo inteiro desacelerar. Obrigado por me trazer aqui!',
        en: 'What a magical spot, {dear} {name}... The sound of the Hidden Waterfall and scent of Mist Lilies make the whole world slow down. Thank you for bringing me here!',
      },
      nextNodeId: 'wf_2',
    },
    wf_2: {
      id: 'wf_2',
      speakerId: partnerId,
      expression: 'happy',
      text: {
        'pt-BR':
          'Vou guardar este pôr do sol na Cachoeira na memória para sempre, {name}. (+50 Afinidade!)',
        en: 'I will treasure this moment by the Waterfall forever, {name}. (+50 Affinity!)',
      },
      nextNodeId: null,
    },
  };
}

export function buildSamiraBark(barkCounter: number): Record<string, DialogueNode> {
  const lines: Array<Record<Language, string>> = [
    {
      'pt-BR':
        'Chegou quem faltava, meu amorzinho! Bem-vindo(a) ao Brilho da Bruma! Senta numa dessas cadeiras de veludo que hoje a gente vai deixar esse visual estupendo — aqui ninguém sai sem brilhar!',
      en: 'Look who finally walked in, my darling! Welcome to Mist Glow! Hop into one of these velvet chairs because today we are making your look stupendous — nobody leaves here without shining!',
    },
    {
      'pt-BR':
        'Ai, {name}, é o maior babado esse teu talento na Fazenda Raiz-Funda! Mas escuta a Samira: uma hidratação com ervas do vale e um corte novo levantam a autoestima lá nas nuvens. Arrasa, meu bem!',
      en: 'Oh, {name}, your talent over at Deep-Root Farm is the talk of the whole valley! Listen to Samira: an herbal valley treatment and a crisp new cut lift your confidence sky-high. Own it, sweetheart!',
    },
    {
      'pt-BR':
        'Troquei o caos da capital pela brisa de Cinzaverde para abrir esse salão dos sonhos, meu amorzinho, e foi a decisão mais estupenda da minha vida! Quer testar uma cor nova ou fazer o Visual Renovado?',
      en: 'I traded the chaos of the capital for the breeze of Cinzaverde to open my dream salon, darling, and it was the most stupendous choice of my life! Ready to try a new shade or a Fresh Look boost?',
    },
    {
      'pt-BR':
        'Olha essa postura, {name} — arrasa, meu bem! Quando quiser chegar chegando na Praça ou na Taberna, passa no meu espelho porque aqui ninguém sai sem brilhar!',
      en: 'Look at that poise, {name} — work it, sweetheart! Anytime you want to make an entrance on the Square or at the Tavern, swing by my mirror because nobody leaves here without shining!',
    },
  ];
  const chosen = lines[barkCounter % lines.length];
  return {
    bark: {
      id: 'bark',
      speakerId: 'samira',
      expression: 'happy',
      text: chosen,
      nextNodeId: null,
    },
  };
}

export function buildHenriqueBark(barkCounter: number): Record<string, DialogueNode> {
  const lines: Array<Record<Language, string>> = [
    {
      'pt-BR':
        'Saudações, {name}. Sou o Dr. Zenon Arquimedes. Vim estudar os efeitos da Bruma na saúde dos moradores aqui na Clínica — trabalho em parceria estritamente profissional com a Enfermeira Josélia.',
      en: 'Greetings, {name}. I am Dr. Zenon Arquimedes. I came to study how the Mist affects villagers here at the Clinic — Nurse Josélia and I share a strictly professional partnership.',
    },
    {
      'pt-BR':
        'Encontrei traços estranhos de esporos nos meus exames... minhas anotações apontam direto para as Catacumbas sob o Cemitério. Se for até lá, leve um Elixir de Vigor.',
      en: 'I traced strange spore residues in my lab notes... all signs point straight to the Catacombs beneath the Graveyard. If you venture down there, carry a Full Vigor Elixir.',
    },
    {
      'pt-BR':
        'Respeite seus limites, {name}. Quem colapsa à meia-noite acaba na minha maca — e já tenho trabalho suficiente analisando os frascos estranhos que andam aparecendo na vila.',
      en: 'Respect your limits, {name}. Collapsing at midnight lands you on my cot — and I already have my hands full analyzing the strange vials surfacing around town.',
    },
  ];
  const chosen = lines[barkCounter % lines.length];
  return {
    bark: {
      id: 'bark',
      speakerId: 'henrique',
      expression: 'neutral',
      text: chosen,
      nextNodeId: null,
    },
  };
}

export function buildShadowMerchantBark(barkCounter: number): Record<string, DialogueNode> {
  const lines: Array<Record<Language, string>> = [
    {
      'pt-BR':
        'Shhh... fale baixo, {name}. Aqui no arco dos Esgotos vendo o que a Prefeitura proíbe: Poção da Sombra, Semente Proibida da Bruma, Lâmina Sombria e relíquias clandestinas.',
      en: 'Shhh... keep your voice low, {name}. Beneath this Sewer arch I sell what Town Hall forbids: Shadow Potions, Forbidden Mist Seeds, Shadow Blades, and clandestine relics.',
    },
    {
      'pt-BR':
        'O jovem médico da Clínica faz perguntas demais sobre os meus frascos... mas a Bruxa do Pântano entende o valor real de cada gota da Bruma.',
      en: 'That young physician at the Clinic asks too many questions about my vials... the Swamp Witch, though, understands the true worth of every drop of Mist.',
    },
    {
      'pt-BR':
        'Se quiser destravar os andares fundos das Minas sem suar nas escadas, leve um Pergaminho de Desbloqueio. Tudo tem seu preço no subsolo.',
      en: 'If you want to unlock deeper Mine Elevator floors faster, take an Unlock Scroll. Everything has its price underground.',
    },
  ];
  const chosen = lines[barkCounter % lines.length];
  return {
    bark: {
      id: 'bark',
      speakerId: 'shadow_merchant',
      expression: 'dark',
      text: chosen,
      nextNodeId: null,
    },
  };
}

export type ClinicFaintReason = 'energy' | 'hp' | 'midnight';

export function buildClinicFaintWakeDialogue(
  attendant: 'henrique' | 'joselia',
  feePaid: number,
  reason: ClinicFaintReason = 'midnight',
  energyPct = 60
): Record<string, DialogueNode> {
  const causePt =
    reason === 'hp'
      ? 'Encontramos você ferido e desacordado após a batalha e trouxemos direto para um leito do Hospital de Cinzaverde.'
      : reason === 'energy'
      ? 'Você forçou o corpo até zerar toda a sua energia e desmaiou de exaustão! Trouxemos você correndo para um leito do Hospital de Cinzaverde.'
      : 'Você ficou acordado até tarde demais e desmaiou de exaustão! Resgatamos você e trouxemos em segurança para um leito do Hospital de Cinzaverde.';
  const causeEn =
    reason === 'hp'
      ? 'We found you injured and unconscious after combat and brought you straight to a bed here at Cinzaverde Hospital.'
      : reason === 'energy'
      ? 'You pushed yourself until your energy hit zero and collapsed from exhaustion! We hurried you straight to a bed here at Cinzaverde Hospital.'
      : 'You stayed up way too late and collapsed from exhaustion! We rescued you and brought you safely to a bed here at Cinzaverde Hospital.';

  if (attendant === 'joselia') {
    return {
      wake_1: {
        id: 'wake_1',
        speakerId: 'joselia',
        expression: 'neutral',
        text: {
          'pt-BR': `Ufa, você finalmente acordou, {name}! ${causePt}`,
          en: `Phew, you are finally awake, {name}! ${causeEn}`,
        },
        nextNodeId: 'wake_2',
      },
      wake_2: {
        id: 'wake_2',
        speakerId: 'joselia',
        expression: 'happy',
        text: {
          'pt-BR':
            feePaid > 0
              ? `Cuidei do seu repouso até o amanhecer: sua Saúde está em 100% e sua Energia recuperou para ${energyPct}%. A taxa médica ficou em ${feePaid} ouros. Cuide melhor do seu ritmo hoje, {name}!`
              : `Cuidei do seu repouso até o amanhecer: sua Saúde está em 100% e sua Energia recuperou para ${energyPct}%. Como você estava com pouco ouro, o atendimento hoje foi gratuito. Cuide melhor do seu ritmo, {name}!`,
          en:
            feePaid > 0
              ? `I watched over your rest until dawn: your HP is back to 100% and your Energy is restored to ${energyPct}%. The medical care fee came to ${feePaid} gold. Please pace yourself better today, {name}!`
              : `I watched over your rest until dawn: your HP is back to 100% and your Energy is restored to ${energyPct}%. Since your purse was light, today's care is completely free. Please pace yourself better, {name}!`,
        },
        nextNodeId: null,
      },
    };
  }

  return {
    wake_1: {
      id: 'wake_1',
      speakerId: 'henrique',
      expression: 'neutral',
      text: {
        'pt-BR': `Bom dia, {name}... ${causePt}`,
        en: `Good morning, {name}... ${causeEn}`,
      },
      nextNodeId: 'wake_2',
    },
    wake_2: {
      id: 'wake_2',
      speakerId: 'henrique',
      expression: 'neutral',
      text: {
        'pt-BR':
          feePaid > 0
            ? `Sua Saúde voltou para 100% e sua Energia está em ${energyPct}%. A taxa médica ficou em ${feePaid} ouros. Descanse melhor esta noite!`
            : `Sua Saúde voltou para 100% e sua Energia está em ${energyPct}%. Hoje dispensamos a taxa médica para que possa se reerguer!`,
        en:
          feePaid > 0
            ? `Your HP is back to 100% and your Energy is at ${energyPct}%. The medical care fee came to ${feePaid} gold. Get proper rest tonight!`
            : `Your HP is back to 100% and your Energy is at ${energyPct}%. We waived the medical fee today so you can recover!`,
      },
      nextNodeId: null,
    },
  };
}

export function buildBentoBark(barkCounter: number): Record<string, DialogueNode> {
  const lines: Array<Record<Language, string>> = [
    {
      'pt-BR':
        'Olá, jovem {name}! Eu sou o Sr. Bento, o velho relojoeiro da Praça. Passo os dias ouvindo o tique-taque da Torre e o murmúrio do rio lá na muralha leste.',
      en: 'Hello, young {name}! I am Mr. Bento, the old clockmaker of the Square. I spend my days listening to the Tower tick and the river hum along the east wall.',
    },
    {
      'pt-BR':
        'Conheci teu avô Alistair quando o relógio da Praça ainda era novo, {name}. Ele dizia que a bruma do vale guarda memórias para quem tem paciência de escutar.',
      en: 'I knew your grandfather Alistair when the Square clock was still brand new, {name}. He used to say the valley mist keeps memories for anyone patient enough to listen.',
    },
    {
      'pt-BR':
        'Se atravessar a ponte sul rumo ao Pântano da Bruma, dê lembranças à Vespera — mas leve cogumelos ou amoras no bolso, que ela respeita quem conhece a mata!',
      en: 'If you cross the south bridge toward Mist Swamp, give my regards to Vespera — just carry mushrooms or berries in your pocket, for she respects folks who know the wilds!',
    },
  ];
  const chosen = lines[barkCounter % lines.length];
  return {
    bark: {
      id: 'bark',
      speakerId: 'bento',
      expression: 'happy',
      text: chosen,
      nextNodeId: null,
    },
  };
}

export function buildVesperaBark(barkCounter: number): Record<string, DialogueNode> {
  const lines: Array<Record<Language, string>> = [
    {
      'pt-BR':
        'Hmm... passos leves sobre o musgo do Pântano da Bruma. Bem-vindo à minha cabana, {name}. Traga cogumelos luminescentes, pinhas ou amoras se quiser provar meus elixires no caldeirão.',
      en: 'Hmm... light footsteps across Mist Swamp moss. Welcome to my cabin, {name}. Bring luminescent swamp mushrooms, pinecones, or wild berries if you wish to sample my cauldron elixirs.',
    },
    {
      'pt-BR':
        'As águas esmeralda do rio carregam ecos desde a Cachoeira até o mar... e os sapos, garças e jacarés do pântano não falam uma palavra, mas sentem quem tem coração sereno.',
      en: 'The emerald river waters carry echoes from the Waterfall all the way to the sea... and the frogs, herons, and gators here never speak a word, yet they sense a calm heart.',
    },
    {
      'pt-BR':
        'Alistair Vane me visitou anos atrás procurando um selo para proteger as 12 Cartas da cobiça da capital. Curioso ver o mesmo brilho curioso nos teus olhos, {name}.',
      en: 'Alistair Vane visited me years ago seeking a seal to shield the 12 Cards from capital greed. Curious to see that same inquisitive spark in your eyes, {name}.',
    },
  ];
  const chosen = lines[barkCounter % lines.length];
  return {
    bark: {
      id: 'bark',
      speakerId: 'vespera',
      expression: 'neutral',
      text: chosen,
      nextNodeId: null,
    },
  };
}

export interface NpcStoryChapterData {
  stage: 1 | 2 | 3 | 4;
  title: Record<Language, string>;
  lines: Array<Record<Language, string>>;
  reward?: DialogueReward;
}

const NPC_STORY_ARCS: Partial<Record<NpcId, Record<1 | 2 | 3 | 4, NpcStoryChapterData>>> = {
  vespera: {
    1: {
      stage: 1,
      title: { 'pt-BR': 'Cap. I — A Guardiã do Pântano', en: 'Ch. I — Guardian of the Bog' },
      lines: [
        {
          'pt-BR': 'Poucos moradores da Praça se aventuram além das pontes de madeira do Pântano da Bruma, {name}. Gostei da tua coragem em bater à minha porta.',
          en: 'Few folks from the Square venture past the wooden bridges of Mist Swamp, {name}. I like your courage in knocking at my door.',
        },
        {
          'pt-BR': 'Colha Cogumelos do Pântano ao redor das raízes dos salgueiros. Com eles eu destilo poções que nem o Dr. Silas ousa tentar.',
          en: 'Gather Swamp Mushrooms around the willow roots. With them I brew elixirs not even Dr. Silas dares attempt.',
        },
      ],
    },
    2: {
      stage: 2,
      title: { 'pt-BR': 'Cap. II — O Pacto da Bruma', en: 'Ch. II — The Mist Pact' },
      lines: [
        {
          'pt-BR': 'Você voltou tantas vezes ao pântano que até as garças já te reconhecem, {name}... Vou te contar um segredo: eu era aprendiz de botânica na capital antes de me exilar aqui.',
          en: 'You have returned to the swamp so often even the herons recognize you, {name}... I will tell you a secret: I was a botany apprentice in the capital before exiling myself here.',
        },
        {
          'pt-BR': 'Fique com este Elixir do Pântano que preparei pensando nas tuas caminhadas longas. Sinto meu coração bater mais tranquilo quando você entra na cabana.',
          en: 'Take this Swamp Elixir I brewed thinking of your long journeys. My heart beats calmer whenever you step inside my cabin.',
        },
      ],
      reward: { itemId: 'potion_swamp_vigor', quantity: 1 },
    },
    3: {
      stage: 3,
      title: { 'pt-BR': 'Cap. III — As Raízes das 12 Cartas', en: 'Ch. III — Roots of the 12 Cards' },
      lines: [
        {
          'pt-BR': 'Alistair não escondeu as 12 Cartas por capricho, {name}. Cada carta ancora um fragmento da memória do vale — da Cachoeira ao Esgoto do rio.',
          en: 'Alistair did not hide the 12 Cards on a whim, {name}. Each card anchors a fragment of the valley’s memory—from the Waterfall to the river Sewers.',
        },
        {
          'pt-BR': 'Guarde esta Poção de Clareza da Bruma. Contigo por perto, o pântano nunca mais pareceu solitário.',
          en: 'Keep this Mist Clarity Potion. With you nearby, the swamp has never felt lonely again.',
        },
      ],
      reward: { itemId: 'potion_mist_clarity', quantity: 1 },
    },
    4: {
      stage: 4,
      title: { 'pt-BR': 'Cap. IV — Promessa sob os Salgueiros', en: 'Ch. IV — Promise Beneath the Willows' },
      lines: [
        {
          'pt-BR': 'Durante décadas achei que a névoa existia para me esconder do mundo, {name}. Mas ela só estava esperando trazer alguém que enxergasse beleza onde os outros viam sombra.',
          en: 'For decades I thought the mist existed to hide me from the world, {name}. Yet it was only waiting to bring someone who sees beauty where others saw shadow.',
        },
        {
          'pt-BR': 'Receba minhas reservas mais preciosas de Elixir do Pântano. Seja como aliado ou algo mais profundo, meu caldeirão e minha alma são teus.',
          en: 'Accept my finest reserve of Swamp Elixirs. Whether as a confidant or something deeper, my cauldron and my spirit are yours.',
        },
      ],
      reward: { itemId: 'potion_swamp_vigor', quantity: 2 },
    },
  },
  joselia: {
    1: {
      stage: 1,
      title: { 'pt-BR': 'Cap. I — Turno da Manhã', en: 'Ch. I — Morning Shift' },
      lines: [
        {
          'pt-BR': 'Oi, {name}! Sou a Enfermeira Josélia Fernandes. Sempre fico feliz quando você passa pela Clínica só para conversar — e não porque desmaiou trabalhando até tarde!',
          en: 'Hi, {name}! I am Nurse Josélia Fernandes. Always glad when you drop by the Clinic just to chat—and not because you fainted working late!',
        },
      ],
    },
    2: {
      stage: 2,
      title: { 'pt-BR': 'Cap. II — Caderno de Chás & Família', en: 'Ch. II — Tea Notebook & Family' },
      lines: [
        {
          'pt-BR': 'Vim para Cinzaverde com meu marido Rildo para criar nossos filhos Samuel e Matheus Henrique em paz, {name}. Aqui sei até o chá favorito de cada morador!',
          en: 'I moved to Cinzaverde with my husband Rildo to raise our sons Samuel and Matheus Henrique in peace, {name}. Here I even know every villager’s favorite tea!',
        },
        {
          'pt-BR': 'Preparei um Chá de Flores fresquinho para você levar na mochila!',
          en: 'I brewed a fresh Flower Tea for you to carry in your pack!',
        },
      ],
      reward: { itemId: 'food_flower_tea', quantity: 2 },
    },
    3: {
      stage: 3,
      title: { 'pt-BR': 'Cap. III — Orgulho de Enfermeira e Mãe', en: 'Ch. III — Nurse & Proud Mother' },
      lines: [
        {
          'pt-BR': 'Você acredita que o Matheus Henrique já decorou o nome de todas as ervas da Clínica, {name}? E o Samuel não larga os recordes do Fliperama — o Rildo ri demais dos dois!',
          en: 'Can you believe Matheus Henrique already memorized every herb in the Clinic, {name}? Meanwhile Samuel won’t stop chasing Arcade high scores—Rildo laughs nonstop at them!',
        },
        {
          'pt-BR': 'Leve este Tônico Energético especial — nossa família torce muito pela sua fazenda!',
          en: 'Take this special Energy Tonic—our whole family roots for your farm!',
        },
      ],
      reward: { itemId: 'tonic_energy_clinic', quantity: 1 },
    },
    4: {
      stage: 4,
      title: { 'pt-BR': 'Cap. IV — Amizade da Família Fernandes', en: 'Ch. IV — Friendship of the Fernandes Home' },
      lines: [
        {
          'pt-BR': 'Você transformou Cinzaverde com sua dedicação, {name}! A porta da Casa da Família Fernandes estará sempre aberta para você — eu, o Rildo, o Samuel e o Matheus Henrique te consideramos parte da família!',
          en: 'You transformed Cinzaverde with your dedication, {name}! The door of the Fernandes Family home is always open to you—Rildo, Samuel, Matheus Henrique, and I consider you part of the family!',
        },
      ],
      reward: { itemId: 'elixir_vigor_clinic', quantity: 1 },
    },
  },
  valentin: {
    1: {
      stage: 1,
      title: { 'pt-BR': 'Cap. I — A Luz do Vale', en: 'Ch. I — Light of the Valley' },
      lines: [
        {
          'pt-BR': 'Ah, {name}! Estava misturando pigmentos de azul-petróleo e ouro para capturar a névoa da Praça. Passar pelo Ateliê sempre melhora minha inspiração.',
          en: 'Ah, {name}! I was blending petroleum-blue and gold pigments to capture the Square mist. Stopping by the Atelier always lifts my inspiration.',
        },
      ],
    },
    2: {
      stage: 2,
      title: { 'pt-BR': 'Cap. II — A Tela Inacabada', en: 'Ch. II — The Unfinished Canvas' },
      lines: [
        {
          'pt-BR': 'Abandonei as galerias frias da capital porque lá pintavam apenas aparências, {name}. Aqui em Cinzaverde cada rosto tem história — e ultimamente só consigo esboçar o teu sorriso.',
          en: 'I left the cold capital galleries because people only painted facades there, {name}. Here in Cinzaverde every face has soul—and lately I keep sketching your smile.',
        },
      ],
      reward: { itemId: 'food_mist_coffee', quantity: 2 },
    },
    3: {
      stage: 3,
      title: { 'pt-BR': 'Cap. III — Retrato de Ouro', en: 'Ch. III — Golden Portrait' },
      lines: [
        {
          'pt-BR': 'Alistair encomendou um brasão ao meu mestre décadas atrás, {name}. Dizia que o herdeiro certo devolveria as cores ao vale. Ele tinha razão em cada pincelada.',
          en: 'Alistair commissioned a crest from my master decades ago, {name}. He said the right heir would return color to the valley. He was right in every brushstroke.',
        },
      ],
      reward: { itemId: 'food_strawberry_jam', quantity: 2 },
    },
    4: {
      stage: 4,
      title: { 'pt-BR': 'Cap. IV — Minha Obra-Prima', en: 'Ch. IV — My Masterpiece' },
      lines: [
        {
          'pt-BR': 'Já pintei amanheceres, rios e estrelas, {name}, mas nenhuma obra se compara a caminhar ao teu lado por Cinzaverde. Minha vida inteira ganhou moldura quando você chegou.',
          en: 'I have painted dawns, rivers, and stars, {name}, yet no canvas compares to walking beside you through Cinzaverde. My whole life found its frame the day you arrived.',
        },
      ],
      reward: { itemId: 'flower_rosa_noturna', quantity: 3 },
    },
  },
  helena: {
    1: {
      stage: 1,
      title: { 'pt-BR': 'Cap. I — Fogo na Bigorna', en: 'Ch. I — Fire on the Anvil' },
      lines: [
        {
          'pt-BR': 'Bons braços de fazendeiro, {name}. Se suas ferramentas perderem o fio na roça ou nas minas, traga na Forja que eu tempero no capricho.',
          en: 'Good farmer’s grip, {name}. If your tools dull in the fields or mines, bring them to the Forge and I’ll temper them right.',
        },
      ],
    },
    2: {
      stage: 2,
      title: { 'pt-BR': 'Cap. II — Aço e Doçura', en: 'Ch. II — Steel and Sweetness' },
      lines: [
        {
          'pt-BR': 'Todo mundo acha que só vivo entre faíscas e ferro frio, {name}... mas quando o turno acaba, gosto de ver o pôr do sol no rio comendo compota de morango. Obrigada por enxergar além da fuligem.',
          en: 'Everyone thinks I only live among sparks and cold iron, {name}... yet after my shift I love watching sunset over the river with strawberry jam. Thanks for seeing past the soot.',
        },
      ],
      reward: { itemId: 'bar_copper', quantity: 2 },
    },
    3: {
      stage: 3,
      title: { 'pt-BR': 'Cap. III — A Lâmina de Alistair', en: 'Ch. III — Alistair’s Blade' },
      lines: [
        {
          'pt-BR': 'Meu pai forjou as dobradiças do teu Celeiro Antigo junto com Alistair, {name}. Disseram que só abriria o verdadeiro potencial quando o vale voltasse a pulsar unido.',
          en: 'My father forged your Ancient Barn hinges alongside Alistair, {name}. They said its true strength would only awaken once the valley beat as one again.',
        },
      ],
      reward: { itemId: 'bar_iron', quantity: 2 },
    },
    4: {
      stage: 4,
      title: { 'pt-BR': 'Cap. IV — Ferro Inquebrável', en: 'Ch. IV — Unbreakable Iron' },
      lines: [
        {
          'pt-BR': 'Forjei mil ferramentas, {name}, mas o laço que criei contigo é mais forte que qualquer liga da Bruma. Onde você for, minha forja e meu coração seguem juntos.',
          en: 'I have forged a thousand tools, {name}, yet the bond we built is stronger than any Mist alloy. Wherever you go, my forge and my heart stand with you.',
        },
      ],
      reward: { itemId: 'bar_gold', quantity: 2 },
    },
  },
  sofia: {
    1: {
      stage: 1,
      title: { 'pt-BR': 'Cap. I — Brisa do Cais', en: 'Ch. I — Pier Breeze' },
      lines: [
        {
          'pt-BR': 'Maré boa hoje, {name}! Repare onde o rio de Cinzaverde encontra o oceano — ali os peixes raros adoram se esconder.',
          en: 'Fine tide today, {name}! Watch where the Cinzaverde river meets the ocean—rare fish love hiding right there.',
        },
      ],
    },
    2: {
      stage: 2,
      title: { 'pt-BR': 'Cap. II — Cartas Náuticas', en: 'Ch. II — Sea Charts' },
      lines: [
        {
          'pt-BR': 'Naveguei sete mares na juventude, {name}, procurando um porto onde o vento não fosse solitário. Acho que só ancorei de verdade quando você apareceu no meu cais.',
          en: 'I sailed seven seas in my youth, {name}, searching for a harbor where the wind wasn’t lonely. I think I only truly dropped anchor when you walked onto my pier.',
        },
      ],
      reward: { itemId: 'food_clara_bread', quantity: 2 },
    },
    3: {
      stage: 3,
      title: { 'pt-BR': 'Cap. III — O Navio na Neblina', en: 'Ch. III — The Ship in the Mist' },
      lines: [
        {
          'pt-BR': 'Em noites de bruma espessa, juro ouvir o sino do velho barco de Alistair tocando perto da foz do rio, {name}. Talvez o mar esteja celebrando a tua volta!',
          en: 'On thick misty nights, I swear I hear Alistair’s old boat bell ringing near the river mouth, {name}. Perhaps the sea is celebrating your return!',
        },
      ],
      reward: { itemId: 'food_strawberry_jam', quantity: 2 },
    },
    4: {
      stage: 4,
      title: { 'pt-BR': 'Cap. IV — Porto Seguro', en: 'Ch. IV — Safe Harbor' },
      lines: [
        {
          'pt-BR': 'Não preciso mais de bússola, {name}. Meu norte agora é qualquer lugar onde eu possa ouvir a tua risada junto ao som das ondas.',
          en: 'I don’t need a compass anymore, {name}. My true north is wherever I can hear your laugh alongside the ocean waves.',
        },
      ],
      reward: { itemId: 'potion_mist_clarity', quantity: 1 },
    },
  },
  lucas: {
    1: {
      stage: 1,
      title: { 'pt-BR': 'Cap. I — Prateleiras em Ordem', en: 'Ch. I — Tidy Shelves' },
      lines: [
        {
          'pt-BR': 'Olá, {name}! Organizei sementes frescas e aspersores na Loja Geral. Qualquer coisa que a fazenda precisar, pode contar comigo!',
          en: 'Hello, {name}! I stocked fresh seeds and sprinklers at the General Store. Anything the farm needs, just count on me!',
        },
      ],
    },
    2: {
      stage: 2,
      title: { 'pt-BR': 'Cap. II — Livros de Contas e Sonhos', en: 'Ch. II — Ledgers and Dreams' },
      lines: [
        {
          'pt-BR': 'Confesso que antes de você chegar eu quase fechei a loja, {name}. Cinzaverde parecia adormecida... mas você reacendeu a esperança de cada comércio da Praça.',
          en: 'I confess that before you arrived I nearly closed the store, {name}. Cinzaverde felt asleep... yet you rekindled hope in every shop on the Square.',
        },
      ],
      reward: { itemId: 'seed_mist_turnip', quantity: 3 },
    },
    3: {
      stage: 3,
      title: { 'pt-BR': 'Cap. III — A Receita do Vale', en: 'Ch. III — The Valley Recipe' },
      lines: [
        {
          'pt-BR': 'Sempre fui tímido atrás do balcão, {name}, mas contigo sinto que posso conversar por horas sem ver o relógio girar. Obrigado por fazer parte dos meus melhores dias.',
          en: 'I was always shy behind the counter, {name}, yet with you I feel we could talk for hours without noticing the clock. Thank you for being part of my best days.',
        },
      ],
      reward: { itemId: 'seed_wall_strawberry', quantity: 3 },
    },
    4: {
      stage: 4,
      title: { 'pt-BR': 'Cap. IV — Colheita de Uma Vida', en: 'Ch. IV — Harvest of a Lifetime' },
      lines: [
        {
          'pt-BR': 'Guardei as sementes mais raras e o meu coração inteiro para este momento, {name}. Caminhar contigo por Cinzaverde é a maior fortuna que eu poderia sonhar.',
          en: 'I saved my rarest seeds and my entire heart for this moment, {name}. Walking through Cinzaverde with you is the greatest fortune I could ever dream of.',
        },
      ],
      reward: { itemId: 'fert_organic_bio', quantity: 3 },
    },
  },
  bento: {
    1: {
      stage: 1,
      title: { 'pt-BR': 'Cap. I — O Tique-Taque da Praça', en: 'Ch. I — Tick of the Square' },
      lines: [
        {
          'pt-BR': 'O tempo em Cinzaverde corre diferente, {name}. Nem apressado como na capital, nem parado — ele acompanha o ritmo das estações e do rio.',
          en: 'Time in Cinzaverde flows differently, {name}. Neither rushed like the capital nor frozen—it moves to the rhythm of the seasons and the river.',
        },
      ],
    },
    2: {
      stage: 2,
      title: { 'pt-BR': 'Cap. II — Lembranças de Alistair', en: 'Ch. II — Memories of Alistair' },
      lines: [
        {
          'pt-BR': 'Alistair sentava comigo neste banco de pedra para tomar café e falar das 12 Cartas, {name}. Dizia que o verdadeiro tesouro não era o ouro, mas a amizade dos vizinhos.',
          en: 'Alistair used to sit with me on this stone bench over coffee talking about the 12 Cards, {name}. He said the real treasure wasn’t gold, but the friendship of neighbors.',
        },
      ],
      reward: { itemId: 'food_mist_coffee', quantity: 2 },
    },
    3: {
      stage: 3,
      title: { 'pt-BR': 'Cap. III — Engrenagens Antigas', en: 'Ch. III — Ancient Gears' },
      lines: [
        {
          'pt-BR': 'Sabia que a tubulação dos esgotos na muralha leste foi construída na mesma época da Torre do Relógio, {name}? Se explorar lá embaixo, leve uma boa espada e tochas!',
          en: 'Did you know the sewer culvert in the east wall was built in the same era as the Clock Tower, {name}? If you explore down there, bring a sturdy blade!',
        },
      ],
      reward: { itemId: 'food_clara_bread', quantity: 2 },
    },
    4: {
      stage: 4,
      title: { 'pt-BR': 'Cap. IV — O Tempo Bem Vivido', en: 'Ch. IV — Time Well Lived' },
      lines: [
        {
          'pt-BR': 'Ver você devolver vida à Fazenda Raiz-Funda me rejuvenesceu vinte anos, {name}. Teu avô estaria orgulhoso demais de ti!',
          en: 'Watching you bring life back to Deep-Root Farm made me feel twenty years younger, {name}. Your grandfather would be so proud of you!',
        },
      ],
      reward: { itemId: 'honey_mist', quantity: 2 },
    },
  },
};

/**
 * Returns a progressive 4-stage story chapter dialogue for ANY NPC in Cinzaverde!
 * Stages: I (0–2♥), II (3–5♥), III (6–8♥), IV (9–10♥).
 * Grants a one-time milestone reward the first time the player hears Stages II, III, or IV.
 */
export function buildNpcProgressiveStoryDialogue(
  npcId: NpcId,
  stage: 1 | 2 | 3 | 4,
  grantMilestoneReward: boolean
): Record<string, DialogueNode> | null {
  const customArc = NPC_STORY_ARCS[npcId]?.[stage];
  if (customArc) {
    const nodes: Record<string, DialogueNode> = {};
    customArc.lines.forEach((line, idx) => {
      const id = `story_${idx}`;
      const isLast = idx === customArc.lines.length - 1;
      nodes[id] = {
        id,
        speakerId: npcId,
        expression: stage >= 3 ? 'happy' : 'neutral',
        text: line,
        nextNodeId: isLast ? null : `story_${idx + 1}`,
        reward: isLast && grantMilestoneReward ? customArc.reward : undefined,
      };
    });
    return nodes;
  }

  // Rich universal 4-stage milestone chapters for every other resident of Cinzaverde
  if (!grantMilestoneReward || stage === 1) return null;

  const profile = NPC_CATALOG[npcId];
  const npcRolePt = profile?.roles['pt-BR'] ?? 'Morador de Cinzaverde';
  const npcRoleEn = profile?.roles.en ?? 'Resident of Cinzaverde';

  const stageLines: Record<2 | 3 | 4, { pt: string; en: string; reward: DialogueReward }> = {
    2: {
      pt: `Sabe, {name}, no começo eu só via você como o recém-chegado da Fazenda Raiz-Funda. Hoje já considero você um verdadeiro amigo de Cinzaverde! Como ${npcRolePt}, guardei este presente para agradecer tua companhia.`,
      en: `You know, {name}, at first I only saw you as the newcomer at Deep-Root Farm. Today I truly consider you a real friend of Cinzaverde! As ${npcRoleEn}, I saved this gift to thank you for your company.`,
      reward: { itemId: 'food_clara_bread', quantity: 1 },
    },
    3: {
      pt: `Quero compartilhar uma memória antiga contigo, {name}: quando a névoa cobriu o vale há dez anos, quase perdemos a esperança. Alistair nos lembrou que raízes profundas resistem a qualquer inverno — e você provou isso na prática!`,
      en: `I want to share an old memory with you, {name}: when the mist blanketed the valley ten years ago, we nearly lost hope. Alistair reminded us that deep roots endure any winter—and you have proved it true!`,
      reward: { itemId: 'food_flower_tea', quantity: 2 },
    },
    4: {
      pt: `Poucas amizades na vida são tão raras quanto a que construímos aqui em Cinzaverde, {name}. Obrigado por cuidar do vale, dos animais e das nossas histórias. Leve esta lembrança especial de todo coração!`,
      en: `Few friendships in life are as rare as the one we built here in Cinzaverde, {name}. Thank you for caring for the valley, its animals, and our stories. Please take this heartfelt keepsake!`,
      reward: { itemId: 'honey_mist', quantity: 2 },
    },
  };

  const entry = stageLines[stage];
  return {
    story_0: {
      id: 'story_0',
      speakerId: npcId,
      expression: 'happy',
      text: { 'pt-BR': entry.pt, en: entry.en },
      reward: entry.reward,
      nextNodeId: null,
    },
  };
}

/**
 * Stage 3A: Exclusive birthday gift thank-you dialogue (3x affinity bonus!).
 */
export function buildBirthdayGiftReactionDialogue(
  npcId: NpcId,
  itemId: ItemId,
  tier: GiftReactionTier
): Record<string, DialogueNode> {
  const itemDef = ITEM_CATALOG[itemId];
  const itemPt = itemDef?.names['pt-BR'] ?? itemId;
  const itemEn = itemDef?.names.en ?? itemId;

  if (tier === 'dislike') {
    const ptDislike =
      npcId === 'maria_helena'
        ? `Credo, {name}!! Justo no meu aniversário você me traz ${itemPt}?! Está querendo me mandar para o chuveiro?! Prefiro mil vezes um ramo de lavanda seca!`
        : `Puxa, {name}... obrigado por lembrar do meu aniversário, mas sinceramente eu não gosto muito de ${itemPt}.`;
    const enDislike =
      npcId === 'maria_helena'
        ? `Good grief, {name}!! On my very birthday you bring me ${itemEn}?! Are you trying to send me to the bath?! I would a thousand times rather have dried lavender!`
        : `Well, {name}... thanks for remembering my birthday, though honestly I really dislike ${itemEn}.`;
    return {
      bday_gift: {
        id: 'bday_gift',
        speakerId: npcId,
        expression: 'angry',
        text: { 'pt-BR': ptDislike, en: enDislike },
        nextNodeId: null,
      },
    };
  }

  const ptLine =
    tier === 'love'
      ? `Oh, meu coração! Você lembrou do meu aniversário e ainda trouxe ${itemPt}, {name}?! Esse é o melhor presente que eu poderia sonhar em Cinzaverde! Obrigado(a) de todo coração!`
      : `Que surpresa maravilhosa, {name}! Você lembrou do meu aniversário e trouxe ${itemPt}! Isso aqueceu meu dia inteiro aqui no vale — muito obrigado(a)!`;

  const enLine =
    tier === 'love'
      ? `Oh, my heart! You remembered my birthday and even brought ${itemEn}, {name}?! That is the best gift I could ever dream of in Cinzaverde! Thank you with all my heart!`
      : `What a wonderful surprise, {name}! You remembered my birthday and brought ${itemEn}! That warmed my whole day here in the valley—thank you so much!`;

  return {
    bday_gift: {
      id: 'bday_gift',
      speakerId: npcId,
      expression: 'happy',
      text: { 'pt-BR': ptLine, en: enLine },
      nextNodeId: null,
    },
  };
}

/**
 * Stage 3A: Celebratory bilingual dialogues for the 4 Seasonal Festivals (Day 14 of each season).
 */
export function buildFestivalCelebrationDialogue(
  season: 'spring' | 'summer' | 'autumn' | 'winter',
  partnerNpcId?: NpcId
): Record<string, DialogueNode> {
  if (season === 'spring') {
    return {
      fest_1: {
        id: 'fest_1',
        speakerId: 'clara',
        expression: 'happy',
        text: {
          'pt-BR':
            'A Feira da Colheita está radiante hoje, {name}! As bancas da Praça Central estão cobertas de flores frescas, pão quentinho e a música dos vizinhos celebrando a Primavera!',
          en: 'The Harvest Fair is glowing today, {name}! The Central Square stalls are draped in fresh blossoms, warm bread, and neighbors celebrating Spring together!',
        },
        nextNodeId: 'fest_2',
      },
      fest_2: {
        id: 'fest_2',
        speakerId: 'bartolomeu',
        expression: 'happy',
        text: {
          'pt-BR':
            'Em nome de toda Cinzaverde, {name}, agradecemos pelo seu empenho na Fazenda Raiz-Funda! Aceite o prêmio oficial da Feira: +250 moedas e 1 Selo Cívico pela prosperidade do vale!',
          en: 'On behalf of all Cinzaverde, {name}, we thank you for revitalizing Deep-Root Farm! Please accept the official Fair prize: +250 gold and 1 Civic Seal for the valley’s prosperity!',
        },
        nextNodeId: null,
      },
    };
  }

  if (season === 'summer') {
    return {
      fest_1: {
        id: 'fest_1',
        speakerId: 'mateus',
        expression: 'happy',
        text: {
          'pt-BR':
            'Olha o rio brilhando, {name}! A Regata das Lanternas de Verão encheu a correnteza de barquinhos iluminados descendo da Cachoeira até a Praia!',
          en: 'Look at the river shining, {name}! The Summer Lantern Regatta filled the current with glowing little boats drifting all the way from the Waterfall to the Beach!',
        },
        nextNodeId: 'fest_2',
      },
      fest_2: {
        id: 'fest_2',
        speakerId: 'sofia',
        expression: 'happy',
        text: {
          'pt-BR':
            'Teu barquinho venceu a curva da ponte com folga, {name}! Toma aqui +200 moedas do prêmio da Regata e uma brisa marítima que renovou toda a sua Energia!',
          en: 'Your lantern boat cleared the bridge bend in first place, {name}! Here is +200 gold from the Regatta prize and a sea breeze that restored your Energy to full!',
        },
        nextNodeId: null,
      },
    };
  }

  if (season === 'autumn') {
    return {
      fest_1: {
        id: 'fest_1',
        speakerId: 'tenorio',
        expression: 'happy',
        text: {
          'pt-BR':
            'Na Noite das Lanternas da Bruma, {name}, acendemos velas douradas da Igreja até o Cemitério em memória de Alistair e dos fundadores de Cinzaverde. A paz no ar hoje é comovente.',
          en: 'On the Night of Mist Lanterns, {name}, we light golden candles from the Church to the Graveyard in memory of Alistair and Cinzaverde’s founders. The peace in the air tonight is deeply moving.',
        },
        nextNodeId: 'fest_2',
      },
      fest_2: {
        id: 'fest_2',
        speakerId: 'vespera',
        expression: 'happy',
        text: {
          'pt-BR':
            'A névoa de Outono sussurrou seu nome entre as lanternas, {name}. Leve este Elixir de Clareza da Bruma e +250 moedas como bênção da noite mais mística do vale!',
          en: 'The Autumn mist whispered your name among the lanterns, {name}. Take this Mist Clarity Elixir and +250 gold as a blessing of the valley’s most mystical night!',
        },
        nextNodeId: null,
      },
    };
  }

  // Winter: Baile de Gala da Névoa (with optional romantic dance partner!)
  const partnerNamePt = partnerNpcId ? NPC_CATALOG[partnerNpcId]?.names['pt-BR'] : null;
  const partnerNameEn = partnerNpcId ? NPC_CATALOG[partnerNpcId]?.names.en : null;

  if (partnerNpcId && partnerNamePt && partnerNameEn) {
    return {
      fest_1: {
        id: 'fest_1',
        speakerId: 'samira',
        expression: 'happy',
        text: {
          'pt-BR':
            'O Baile de Gala da Névoa está um espetáculo sob a neve, {name}! A Praça Central nunca brilhou tanto — e olha quem está esperando por uma valsa contigo...',
          en: 'The Winter Mist Gala Ball is dazzling under the snowfall, {name}! Central Square has never sparkled like this—and look who is waiting to share a waltz with you...',
        },
        nextNodeId: 'fest_2',
      },
      fest_2: {
        id: 'fest_2',
        speakerId: partnerNpcId,
        expression: 'happy',
        text: {
          'pt-BR':
            'Dançar contigo sob os flocos de neve, {name}, fez este inverno parecer o mais quente da minha vida... Obrigado(a) por escolher passar a noite do Baile comigo. Nunca vou esquecer este momento. ♥',
          en: 'Dancing with you under the falling snow, {name}, made this winter feel like the warmest of my life... Thank you for choosing to spend the Gala night with me. I will never forget this moment. ♥',
        },
        nextNodeId: null,
      },
    };
  }

  return {
    fest_1: {
      id: 'fest_1',
      speakerId: 'samira',
      expression: 'happy',
      text: {
        'pt-BR':
          'Que noite inesquecível no Baile de Gala da Névoa, {name}! Luzes douradas, neve caindo devagar e todos os moradores de Cinzaverde brindando juntos!',
        en: 'What an unforgettable night at the Mist Gala Ball, {name}! Golden lights, soft falling snow, and all of Cinzaverde raising a toast together!',
      },
      nextNodeId: 'fest_2',
    },
    fest_2: {
      id: 'fest_2',
      speakerId: 'valentin',
      expression: 'happy',
      text: {
        'pt-BR':
          'Seu visual está impecável sob as luzes do baile, {name}! Toda a cidade ganhou afinidade contigo esta noite — e leve +300 moedas do sorteio festivo de Inverno!',
        en: 'Your look is radiant under the gala lights, {name}! The entire town grew closer to you tonight—and take +300 gold from the Winter festival raffle!',
      },
      nextNodeId: null,
    },
  };
}

export const STORY_ACT_META: Record<
  StoryAct,
  {
    title: Record<Language, string>;
    subtitle: Record<Language, string>;
    goalHint: Record<Language, string>;
  }
> = {
  1: {
    title: {
      'pt-BR': 'Ato I — Relutância e Sobrevivência',
      en: 'Act I — Reluctance & Survival',
    },
    subtitle: {
      'pt-BR': 'Chegada sem escolha após a falência na cidade.',
      en: 'A reluctant arrival after losing everything in the city.',
    },
    goalHint: {
      'pt-BR': 'Conclua 1 construção com o Engenheiro Marcos e conquiste 3♥ com 2 moradores.',
      en: 'Complete 1 build with Engineer Marcos and reach 3♥ with 2 villagers.',
    },
  },
  2: {
    title: {
      'pt-BR': 'Ato II — Pertencimento Crescente',
      en: 'Act II — Growing Roots',
    },
    subtitle: {
      'pt-BR': 'A desconfiança dá lugar ao orgulho pela terra e pelos amigos.',
      en: 'Reluctance gives way to quiet pride in the land and new friendships.',
    },
    goalHint: {
      'pt-BR': 'Reforme a Casa da Fazenda ou prospere com 5♥ junto aos moradores.',
      en: 'Renovate the Farmhouse or reach 5♥ alongside the villagers.',
    },
  },
  3: {
    title: {
      'pt-BR': 'Ato III — Lar Verdadeiro',
      en: 'Act III — A True Home',
    },
    subtitle: {
      'pt-BR': 'O sítio deixou de ser obrigação e virou sua verdadeira casa.',
      en: 'Deep-Root Farm ceased to be an obligation and became your true home.',
    },
    goalHint: {
      'pt-BR': 'Visite a varanda da Fazenda ao entardecer para uma lembrança especial.',
      en: 'Visit the Farmhouse porch at dusk for a special reflection.',
    },
  },
};

export type StoryArcNpcId =
  | 'bartolomeu'
  | 'marcos'
  | 'henrique'
  | 'joselia'
  | 'samira'
  | 'vespera'
  | 'shadow_merchant';

export const STORY_ARC_NPC_IDS: ReadonlySet<NpcId> = new Set<NpcId>([
  'bartolomeu',
  'marcos',
  'henrique',
  'joselia',
  'samira',
  'vespera',
  'shadow_merchant',
]);

/**
 * Interactive 3-Act emotional arc dialogues (Act 1: Reluctant / Bankrupt -> Act 2: Adapting -> Act 3: True Home)
 * for the 7 core Cinzaverde villagers. Each includes expressive player response choices & unique NPC reactions.
 */
export function buildStoryActNpcDialogue(
  npcId: StoryArcNpcId,
  storyAct: StoryAct
): Record<string, DialogueNode> {
  if (npcId === 'bartolomeu') {
    if (storyAct === 1) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'bartolomeu',
          expression: 'neutral',
          text: {
            'pt-BR':
              'Ah, {name}! Vi pelas malas que a chegada da capital não foi exatamente planejada com antecedência. Como estão os primeiros dias naquele terreno tomado de mato?',
            en: 'Ah, {name}! I could tell from your bags that leaving the capital was not exactly planned in advance. How are your first days handling that overgrown plot?',
          },
          choices: [
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'Não me entenda mal, Prefeito — só estou aqui porque perdi tudo na cidade.',
                en: "Don't get me wrong, Mayor—I'm only here because I lost everything in the city.",
              },
              affinityDelta: { npcId: 'bartolomeu', amount: 12 },
              nextNodeId: 'arc_r1',
            },
            {
              archetype: 'sarcastic',
              text: {
                'pt-BR': 'Assim que eu quitar minhas dívidas, talvez eu vá embora de Cinzaverde.',
                en: 'As soon as I pay off my debts, I might leave Cinzaverde behind.',
              },
              affinityDelta: { npcId: 'bartolomeu', amount: 10 },
              nextNodeId: 'arc_r2',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'bartolomeu',
          expression: 'happy',
          text: {
            'pt-BR':
              'Ora, sinceridade rara, {name}! Pois saiba que metade dos fundadores de Cinzaverde desembarcou aqui sem um tostão no bolso. Dê uma chance à terra — ela não cobra juros abusivos como os bancos da capital.',
            en: 'Rare honesty, {name}! Half of Cinzaverde’s founders arrived without a coin to their name. Give this soil a chance—it never charges ruinous interest like capital banks.',
          },
          nextNodeId: null,
        },
        arc_r2: {
          id: 'arc_r2',
          speakerId: 'bartolomeu',
          expression: 'happy',
          text: {
            'pt-BR':
              'Haha! A porta da estrada fica sempre aberta, {commissioner} {name}. Mas aposto meu melhor carimbo oficial que o ritmo desta praça ainda vai fazer você rasgar a passagem de volta!',
            en: 'Haha! The valley road is always open, {commissioner} {name}. Yet I wager my finest official stamp that the rhythm of this square will make you tear up your return ticket!',
          },
          nextNodeId: null,
        },
      };
    }
    if (storyAct === 2) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'bartolomeu',
          expression: 'happy',
          text: {
            'pt-BR':
              'Os registros da Prefeitura não mentem, {name}! A Fazenda Raiz-Funda está renascendo e até seu passo pela praça parece mais leve ultimamente.',
            en: 'Town Hall records never lie, {name}! Deep-Root Farm is coming back to life, and even your stride across the square looks lighter lately.',
          },
          choices: [
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'Nunca pensei que eu fosse gostar de acordar cedo para cuidar da terra.',
                en: 'I never thought I would actually enjoy waking up early to tend the land.',
              },
              affinityDelta: { npcId: 'bartolomeu', amount: 15 },
              nextNodeId: 'arc_r1',
            },
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'A cidade grande parece tão distante agora... até esqueci do barulho de lá.',
                en: 'The big city feels so far away now... I almost forgot all that noise.',
              },
              affinityDelta: { npcId: 'bartolomeu', amount: 15 },
              nextNodeId: 'arc_r2',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'bartolomeu',
          expression: 'happy',
          text: {
            'pt-BR':
              'Pois o vale retribui cada manhã de suor com paz de espírito, {name}. Alistair ficaria imensamente orgulhoso do que você está erguendo.',
            en: 'The valley repays every early morning of honest toil with peace of mind, {name}. Alistair would be immensely proud of what you are building.',
          },
          nextNodeId: null,
        },
        arc_r2: {
          id: 'arc_r2',
          speakerId: 'bartolomeu',
          expression: 'happy',
          text: {
            'pt-BR':
              'Viu só? Eu quase perdi meu carimbo naquela aposta... mas fico feliz demais em ver Cinzaverde ganhando espaço no seu coração!',
            en: 'See? I almost risked my official stamp on that bet... yet I could not be happier watching Cinzaverde win a place in your heart!',
          },
          nextNodeId: null,
        },
      };
    }
    return {
      arc_open: {
        id: 'arc_open',
        speakerId: 'bartolomeu',
        expression: 'happy',
        text: {
          'pt-BR':
            'Olhe ao redor, {name}. A vila inteira prospera ao lado da Fazenda Raiz-Funda. Ainda pensa em voltar para a cidade grande algum dia?',
          en: 'Look around, {name}. The entire town flourishes alongside Deep-Root Farm. Do you ever still think about going back to the big city?',
        },
        choices: [
          {
            archetype: 'empathetic',
            text: {
              'pt-BR':
                'Eu vim para cá sem escolha, fugindo da falência... mas hoje não trocaria Cinzaverde por nada no mundo.',
              en: 'I came here with no choice, running from bankruptcy... yet today I would not trade Cinzaverde for anything in the world.',
            },
            affinityDelta: { npcId: 'bartolomeu', amount: 20 },
            nextNodeId: 'arc_r1',
          },
        ],
      },
      arc_r1: {
        id: 'arc_r1',
        speakerId: 'bartolomeu',
        expression: 'happy',
        text: {
          'pt-BR':
            'Essas são as palavras mais bonitas que já ouvi diante desta Prefeitura, {name}. Cinzaverde é oficialmente — e para sempre — o seu lar!',
          en: 'Those are the finest words ever spoken before this Town Hall, {name}. Cinzaverde is officially—and forever—your home!',
        },
        nextNodeId: null,
      },
    };
  }

  if (npcId === 'marcos') {
    if (storyAct === 1) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'marcos',
          expression: 'neutral',
          text: {
            'pt-BR':
              'E aí, {name}! Deu uma olhada nas placas de terreno lá no Sítio Raiz-Funda? Sei que a primeira impressão com tanta pedra e galho assusta quem acabou de chegar da cidade...',
            en: 'Hey there, {name}! Took a look at the reserved plots back at Deep-Root Farm? I know the first impression with all those rocks and weeds can scare city newcomers...',
          },
          choices: [
            {
              archetype: 'sarcastic',
              text: {
                'pt-BR': 'Esse mato todo parece trabalho demais... Só estou aqui porque fali.',
                en: 'All those weeds look like way too much work... I am only here because I went broke.',
              },
              affinityDelta: { npcId: 'marcos', amount: 12 },
              nextNodeId: 'arc_r1',
            },
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'Não pretendo enraizar aqui. Quero só levantar dinheiro e pagar o que devo.',
                en: 'I do not plan to put down roots here. I just need to earn gold and clear my debts.',
              },
              affinityDelta: { npcId: 'marcos', amount: 12 },
              nextNodeId: 'arc_r2',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'marcos',
          expression: 'happy',
          text: {
            'pt-BR':
              'Haha, relaxa! Já vi outros chegarem exatamente assim, jurando que não duravam uma semana. Quando a primeira tábua do galinheiro fica de pé, a cabeça muda rapidinho — conta comigo!',
            en: 'Haha, relax! I have seen others arrive the exact same way, swearing they would not last a week. Once the first coop timber goes up, your mind shifts fast—count on me!',
          },
          nextNodeId: null,
        },
        arc_r2: {
          id: 'arc_r2',
          speakerId: 'marcos',
          expression: 'happy',
          text: {
            'pt-BR':
              'Justo demais! Então vamos trabalhar como profissionais: me traga madeira e pedra que eu transformo seu sítio numa máquina de produzir ouro. O resto a gente vê depois!',
            en: 'Fair enough! Then let us work like pros: bring me wood and stone and I will turn your farm into a gold-making engine. We will see about the rest later!',
          },
          nextNodeId: null,
        },
      };
    }
    if (storyAct === 2) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'marcos',
          expression: 'happy',
          text: {
            'pt-BR':
              'Olha só quem não reclama mais de calo na mão! Suas obras no sítio ficaram firmes feito rocha, {name}. Já está pegando gosto pela coisa?',
            en: 'Look who stopped complaining about blisters! Your farm builds turned out solid as stone, {name}. Starting to enjoy it?',
          },
          choices: [
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'Nunca pensei que eu fosse gostar tanto de ver cada parede subindo na minha terra.',
                en: 'I never imagined enjoying watching every new wall rise on my own land this much.',
              },
              affinityDelta: { npcId: 'marcos', amount: 16 },
              nextNodeId: 'arc_r1',
            },
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'A cidade grande parece tão distante agora... aqui meu esforço realmente aparece.',
                en: 'The big city feels so distant now... here my effort actually shows.',
              },
              affinityDelta: { npcId: 'marcos', amount: 15 },
              nextNodeId: 'arc_r2',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'marcos',
          expression: 'happy',
          text: {
            'pt-BR':
              'Eu avisei! Não existe prédio de vidro na capital que dê o orgulho de olhar um celeiro construído com seu próprio suor!',
            en: 'I told you so! No glass tower in the capital gives the pride of looking at a barn built with your own sweat!',
          },
          nextNodeId: null,
        },
        arc_r2: {
          id: 'arc_r2',
          speakerId: 'marcos',
          expression: 'happy',
          text: {
            'pt-BR':
              'Falou tudo, {name}! Quando quiser reformar a Casa completa com cozinha e quarto amplo, minha prancheta está esperando por você.',
            en: 'Well said, {name}! Whenever you are ready to renovate the full Farmhouse with a kitchen and nursery, my drafting table is waiting.',
          },
          nextNodeId: null,
        },
      };
    }
    return {
      arc_open: {
        id: 'arc_open',
        speakerId: 'marcos',
        expression: 'happy',
        text: {
          'pt-BR':
            'Lembra do dia em que você olhou aquele matagal todo e quase deu meia-volta, {name}? Hoje sua fazenda é a obra-prima do vale inteiro!',
          en: 'Remember the day you stared at all those weeds and nearly turned right around, {name}? Today your farm is the crown jewel of the whole valley!',
        },
        choices: [
          {
            archetype: 'empathetic',
            text: {
              'pt-BR':
                'Eu vim para cá sem escolha, fugindo da falência... mas hoje não trocaria Cinzaverde por nada no mundo.',
              en: 'I came here with no choice, fleeing bankruptcy... yet today I would not trade Cinzaverde for anything in the world.',
            },
            affinityDelta: { npcId: 'marcos', amount: 20 },
            nextNodeId: 'arc_r1',
          },
        ],
      },
      arc_r1: {
        id: 'arc_r1',
        speakerId: 'marcos',
        expression: 'happy',
        text: {
          'pt-BR':
            'Hahaha, e olha que eu nunca erro uma previsão estrutural! Foi uma honra construir esse lar junto com você, {name}!',
          en: 'Hahaha, and I never miss a structural forecast! It has been an honor building this home alongside you, {name}!',
        },
        nextNodeId: null,
      },
    };
  }

  if (npcId === 'henrique') {
    if (storyAct === 1) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'henrique',
          expression: 'neutral',
          text: {
            'pt-BR':
              'Boa tarde, {name}. Sou o Dr. Zenon Arquimedes — trabalho aqui na Clínica em parceria profissional com a Enfermeira Josélia. Notei suas olheiras de quem atravessou semanas difíceis na capital...',
            en: 'Good day, {name}. I am Dr. Zenon Arquimedes—I run this Clinic in professional partnership with Nurse Josélia. I noticed the fatigue in your eyes from rough weeks in the capital...',
          },
          choices: [
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'Não me entenda mal, doutor... só vim para cá porque perdi tudo na cidade.',
                en: "Don't misunderstand, Doctor... I only came here because I lost everything in the city.",
              },
              affinityDelta: { npcId: 'henrique', amount: 14 },
              nextNodeId: 'arc_r1',
            },
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'Assim que eu quitar minhas dívidas, talvez eu vá embora. Só preciso aguentar firme.',
                en: 'Once I pay off my debts, I might leave. I just need to push through.',
              },
              affinityDelta: { npcId: 'henrique', amount: 12 },
              nextNodeId: 'arc_r2',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'henrique',
          expression: 'happy',
          text: {
            'pt-BR':
              'Como médico, posso lhe garantir uma coisa, {name}: fugir da cidade às vezes cura muito mais do que qualquer remédio desta clínica. Respire o ar do vale sem culpa.',
            en: 'As a physician, I can promise you one thing, {name}: escaping the city sometimes heals far more than any medicine on my shelves. Breathe the valley air without guilt.',
          },
          nextNodeId: null,
        },
        arc_r2: {
          id: 'arc_r2',
          speakerId: 'henrique',
          expression: 'neutral',
          text: {
            'pt-BR':
              'Entendo a pressão, mas não force o corpo até o limite. Fugir da cidade às vezes cura mais do que remédio — desde que você se permita descansar à noite.',
            en: 'I understand the pressure, yet do not push your body past the brink. Leaving the city sometimes heals more than medicine—provided you actually let yourself rest at night.',
          },
          nextNodeId: null,
        },
      };
    }
    if (storyAct === 2) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'henrique',
          expression: 'happy',
          text: {
            'pt-BR':
              'Excelente fisionomia hoje, {name}! O cansaço tenso dos primeiros dias quase sumiu do seu rosto. O trabalho no campo tem feito bem à sua saúde?',
            en: 'You look remarkably well today, {name}! That tense exhaustion from your early days is nearly gone. Has working the land been good for your health?',
          },
          choices: [
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'Você tinha razão, doutor. Nunca pensei que gostaria de acordar cedo para cuidar da terra.',
                en: 'You were right, Doctor. I never thought I would love waking early to tend the earth.',
              },
              affinityDelta: { npcId: 'henrique', amount: 16 },
              nextNodeId: 'arc_r1',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'henrique',
          expression: 'happy',
          text: {
            'pt-BR':
              'Diagnóstico confirmado com sucesso! Continue assim — e mantenha um bom prato quente na rotina para encarar as Minas com vigor.',
            en: 'Diagnosis confirmed! Keep it up—and keep a warm meal in your routine to face the Mines with strength.',
          },
          nextNodeId: null,
        },
      };
    }
    return {
      arc_open: {
        id: 'arc_open',
        speakerId: 'henrique',
        expression: 'happy',
        text: {
          'pt-BR':
            'É admirável ver sua transformação desde a semana em que chegou exausto da capital, {name}. Você realmente encontrou o seu equilíbrio aqui.',
          en: 'It is remarkable seeing how much you have transformed since arriving exhausted from the capital, {name}. You truly found your balance here.',
        },
        choices: [
          {
            archetype: 'empathetic',
            text: {
              'pt-BR':
                'Eu vim para cá sem escolha, fugindo da falência... mas hoje não trocaria Cinzaverde por nada no mundo.',
              en: 'I came here with no choice, fleeing bankruptcy... yet today I would not trade Cinzaverde for anything in the world.',
            },
            affinityDelta: { npcId: 'henrique', amount: 20 },
            nextNodeId: 'arc_r1',
          },
        ],
      },
      arc_r1: {
        id: 'arc_r1',
        speakerId: 'henrique',
        expression: 'happy',
        text: {
          'pt-BR':
            'Fico genuinamente feliz por você, {name}. A melhor cura sempre foi encontrar um lugar ao qual pertencemos.',
          en: 'I am genuinely happy for you, {name}. The finest cure has always been finding a place where we truly belong.',
        },
        nextNodeId: null,
      },
    };
  }

  if (npcId === 'joselia') {
    if (storyAct === 1) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'joselia',
          expression: 'happy',
          text: {
            'pt-BR':
              'Oi, {name}! Sou a Enfermeira Josélia — eu e meu colega Dr. Zenon Arquimedes cuidamos da Clínica juntos. Você parece um pouco perdido(a) com toda essa mudança repentina...',
            en: 'Hi, {name}! I am Nurse Josélia—my colleague Dr. Zenon Arquimedes and I run the Clinic together. You look a little overwhelmed by such a sudden move...',
          },
          choices: [
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'Não me entenda mal, Josélia... só estou aqui porque perdi tudo na cidade.',
                en: "Don't get me wrong, Josélia... I'm only here because I lost everything in the city.",
              },
              affinityDelta: { npcId: 'joselia', amount: 15 },
              nextNodeId: 'arc_r1',
            },
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'Esse mato todo parece trabalho demais para quem começou só com 100 ouros.',
                en: 'All these weeds feel like too much work when starting with only 100 gold.',
              },
              affinityDelta: { npcId: 'joselia', amount: 14 },
              nextNodeId: 'arc_r2',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'joselia',
          expression: 'happy',
          text: {
            'pt-BR':
              'Eu sei que recomeçar do zero aperta o peito, {name}. Mas aqui em Cinzaverde ninguém precisa carregar o mundo sozinho — sempre que cansar, passa na Clínica para um chá quente!',
            en: 'I know starting over from scratch weighs heavy on the heart, {name}. Yet here in Cinzaverde nobody carries the world alone—whenever you tire, drop by the Clinic for warm tea!',
          },
          nextNodeId: null,
        },
        arc_r2: {
          id: 'arc_r2',
          speakerId: 'joselia',
          expression: 'happy',
          text: {
            'pt-BR':
              'Um passo de cada vez, {name}! Limpa um cantinho hoje, planta umas sementes amanhã... e promete que não vai desmaiar trabalhando até meia-noite, combinado?',
            en: 'One step at a time, {name}! Clear a small patch today, sow a few seeds tomorrow... and promise me you will not work until you faint at midnight, deal?',
          },
          nextNodeId: null,
        },
      };
    }
    if (storyAct === 2) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'joselia',
          expression: 'happy',
          text: {
            'pt-BR':
              'Que sorriso lindo hoje, {name}! Dá para ver de longe que o Sítio Raiz-Funda já não parece aquele fardo pesado do começo!',
            en: 'What a bright smile today, {name}! Anyone can see from afar that Deep-Root Farm no longer feels like that heavy burden from the start!',
          },
          choices: [
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'A cidade grande parece tão distante agora... e vocês me fizeram sentir bem-vindo(a).',
                en: 'The big city feels so far away now... and everyone here made me feel welcome.',
              },
              affinityDelta: { npcId: 'joselia', amount: 18 },
              nextNodeId: 'arc_r1',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'joselia',
          expression: 'happy',
          text: {
            'pt-BR':
              'Ai, isso aquece meu coração! Cinzaverde ficou muito mais viva desde que você decidiu ficar firme por aqui, {name}. ♥',
            en: 'Oh, that warms my heart! Cinzaverde has been so much brighter ever since you chose to stay strong here, {name}. ♥',
          },
          nextNodeId: null,
        },
      };
    }
    return {
      arc_open: {
        id: 'arc_open',
        speakerId: 'joselia',
        expression: 'happy',
        text: {
          'pt-BR':
            'Quando lembro daquela primeira semana em que você olhava para a estrada querendo fugir de volta para a cidade, {name}... hoje você brilha aqui!',
          en: 'When I think back to that first week when you stared down the road wishing to head back to the city, {name}... today you truly shine here!',
        },
        choices: [
          {
            archetype: 'empathetic',
            text: {
              'pt-BR':
                'Eu vim para cá sem escolha, fugindo da falência... mas hoje não trocaria Cinzaverde por nada no mundo.',
              en: 'I came here with no choice, fleeing bankruptcy... yet today I would not trade Cinzaverde for anything in the world.',
            },
            affinityDelta: { npcId: 'joselia', amount: 22 },
            nextNodeId: 'arc_r1',
          },
        ],
      },
      arc_r1: {
        id: 'arc_r1',
        speakerId: 'joselia',
        expression: 'happy',
        text: {
          'pt-BR':
            'E nós também não trocaríamos ter você neste vale por nada, {name}! Seja feliz no lar que você construiu com tanto carinho. ♥',
          en: 'And we would not trade having you in this valley for anything either, {name}! Be happy in the home you built with so much love. ♥',
        },
        nextNodeId: null,
      },
    };
  }

  if (npcId === 'samira') {
    if (storyAct === 1) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'samira',
          expression: 'happy',
          text: {
            'pt-BR':
              'Olha só essa carinha de quem acabou de sair da capital, meu amorzinho! Bem-vindo(a) ao Brilho da Bruma — me conta, está gostando da calmaria de Cinzaverde ou morrendo de saudade do asfalto?',
            en: 'Look at that fresh-out-of-the-capital face, darling! Welcome to Mist Glow—tell me honestly, loving Cinzaverde’s calm or missing the city asphalt?',
          },
          choices: [
            {
              archetype: 'sarcastic',
              text: {
                'pt-BR': 'Não me entenda mal, Samira — só estou aqui porque perdi tudo na cidade.',
                en: "Don't get me wrong, Samira—I'm only here because I lost everything in the city.",
              },
              affinityDelta: { npcId: 'samira', amount: 14 },
              nextNodeId: 'arc_r1',
            },
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'Assim que eu quitar minhas dívidas, talvez eu vá embora de volta para lá.',
                en: 'Once I clear my debts, I might head right back there.',
              },
              affinityDelta: { npcId: 'samira', amount: 14 },
              nextNodeId: 'arc_r2',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'samira',
          expression: 'happy',
          text: {
            'pt-BR':
              'Hahaha, ai meu bem, eu também fugi da capital com a mala torta! Escuta a Samira: Cinzaverde tem um jeito muito curioso de conquistar até os mais teimosos. Aguarde e verá!',
            en: 'Hahaha, oh sweetheart, I fled the capital with a crooked suitcase too! Listen to Samira: Cinzaverde has a funny way of winning over even the most stubborn folks. Just wait and see!',
          },
          nextNodeId: null,
        },
        arc_r2: {
          id: 'arc_r2',
          speakerId: 'samira',
          expression: 'happy',
          text: {
            'pt-BR':
              'Aham, sei bem dessa história, meu amorzinho! Cinzaverde tem um jeito curioso de conquistar até os mais teimosos — dou poucos meses para você esquecer aquele trânsito cinzento!',
            en: 'Uh-huh, I know that line, darling! Cinzaverde has a curious way of winning over even the most stubborn hearts—I give it a few months before you forget that grey city traffic!',
          },
          nextNodeId: null,
        },
      };
    }
    if (storyAct === 2) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'samira',
          expression: 'happy',
          text: {
            'pt-BR':
              'E então, {name}? Cadê aquela pessoa teimosa que ia fazer as malas na primeira oportunidade? Você está radiante cuidando desse sítio!',
            en: 'Well then, {name}? Where is that stubborn newcomer who swore they would pack up at the first chance? You are glowing tending that farm!',
          },
          choices: [
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'Você acertou, Samira... nunca pensei que eu fosse gostar tanto de acordar cedo para cuidar da terra.',
                en: 'You called it, Samira... I never thought I would enjoy waking early to tend the earth this much.',
              },
              affinityDelta: { npcId: 'samira', amount: 18 },
              nextNodeId: 'arc_r1',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'samira',
          expression: 'happy',
          text: {
            'pt-BR':
              'Arrasa, meu bem!! Eu sabia! Quando a gente para de lutar contra o vento do vale, a vida fica estupenda!',
            en: 'Own it, sweetheart!! I knew it! The moment you stop fighting the valley breeze, life turns stupendous!',
          },
          nextNodeId: null,
        },
      };
    }
    return {
      arc_open: {
        id: 'arc_open',
        speakerId: 'samira',
        expression: 'happy',
        text: {
          'pt-BR':
            'Olha para você agora, {name} — estrela absoluta de Cinzaverde! Ainda sente saudade daquela cidade cinzenta?',
          en: 'Look at you now, {name}—the absolute star of Cinzaverde! Still missing that grey city at all?',
        },
        choices: [
          {
            archetype: 'empathetic',
            text: {
              'pt-BR':
                'Eu vim para cá sem escolha, fugindo da falência... mas hoje não trocaria Cinzaverde por nada no mundo.',
              en: 'I came here with no choice, fleeing bankruptcy... yet today I would not trade Cinzaverde for anything in the world.',
            },
            affinityDelta: { npcId: 'samira', amount: 20 },
            nextNodeId: 'arc_r1',
          },
        ],
      },
      arc_r1: {
        id: 'arc_r1',
        speakerId: 'samira',
        expression: 'happy',
        text: {
          'pt-BR':
            'Que coisa mais estupenda de ouvir, meu amorzinho! Aqui ninguém sai sem brilhar — e você iluminou a vila inteira!',
          en: 'What a stupendous thing to hear, darling! Nobody leaves here without shining—and you lit up the entire town!',
        },
        nextNodeId: null,
      },
    };
  }

  if (npcId === 'vespera') {
    if (storyAct === 1) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'vespera',
          expression: 'neutral',
          text: {
            'pt-BR':
              'A fumaça do meu caldeirão tremeu quando você cruzou a ponte, {name}. Carrega nos ombros o cheiro de chuva da cidade... e uma relutância antiga.',
            en: 'My cauldron smoke shivered the moment you crossed the bridge, {name}. You carry the scent of city rain on your shoulders... and a heavy reluctance.',
          },
          choices: [
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'Não vim por magia, Vespera — perdi tudo e aquela carta foi minha única saída.',
                en: 'I did not come for magic, Vespera—I lost everything and that letter was my only way out.',
              },
              affinityDelta: { npcId: 'vespera', amount: 14 },
              nextNodeId: 'arc_r1',
            },
            {
              archetype: 'sarcastic',
              text: {
                'pt-BR': 'Esse mato e essa névoa toda são demais para mim. Só quero me reerguer.',
                en: 'All these weeds and mist are too much for me. I just want to get back on my feet.',
              },
              affinityDelta: { npcId: 'vespera', amount: 12 },
              nextNodeId: 'arc_r2',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'vespera',
          expression: 'happy',
          text: {
            'pt-BR':
              'Heh... na capital chamam de falência. Na Bruma, chamamos de chamado. Ninguém recebe um selo esmeralda por debaixo da porta por acaso, {name}.',
            en: 'Heh... in the capital they call it bankruptcy. In the Mist, we call it a summoning. Nobody finds an emerald wax seal beneath their door by accident, {name}.',
          },
          nextNodeId: null,
        },
        arc_r2: {
          id: 'arc_r2',
          speakerId: 'vespera',
          expression: 'neutral',
          text: {
            'pt-BR':
              'A terra selvagem testa quem chega desconfiado. Mas escute bem: as raízes de Raiz-Funda reconhecem quem tem coragem de recomeçar.',
            en: 'Wild ground always tests reluctant newcomers. Yet listen closely: the roots of Deep-Root recognize anyone brave enough to start anew.',
          },
          nextNodeId: null,
        },
      };
    }
    if (storyAct === 2) {
      return {
        arc_open: {
          id: 'arc_open',
          speakerId: 'vespera',
          expression: 'happy',
          text: {
            'pt-BR':
              'Curioso... a bruma ao seu redor já não recua em silêncio, {name}. Suas mãos agora têm o cheiro da terra fértil e não mais da pressa da capital.',
            en: 'Curious... the mist around you no longer recoils in silence, {name}. Your hands carry the scent of fertile soil now instead of capital haste.',
          },
          choices: [
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'A cidade grande parece tão distante agora... começo a entender por que meu avô amava este vale.',
                en: 'The big city feels so far away now... I am starting to understand why my grandfather loved this valley.',
              },
              affinityDelta: { npcId: 'vespera', amount: 18 },
              nextNodeId: 'arc_r1',
            },
          ],
        },
        arc_r1: {
          id: 'arc_r1',
          speakerId: 'vespera',
          expression: 'happy',
          text: {
            'pt-BR':
              'Então o selo esmeralda cumpriu sua promessa. Quando a terra escolhe alguém, a magia floresce sem pressa.',
            en: 'Then the emerald seal kept its promise. When the land chooses someone, magic blooms without haste.',
          },
          nextNodeId: null,
        },
      };
    }
    return {
      arc_open: {
        id: 'arc_open',
        speakerId: 'vespera',
        expression: 'happy',
        text: {
          'pt-BR':
            'Os vagalumes do pântano e os da sua varanda agora brilham na mesma cadência, {name}. O coração relutante finalmente encontrou repouso?',
          en: 'The fireflies of the bog and those on your porch now glow in the same rhythm, {name}. Has your reluctant heart finally found peace?',
        },
        choices: [
          {
            archetype: 'empathetic',
            text: {
              'pt-BR':
                'Eu vim para cá sem escolha, fugindo da falência... mas hoje não trocaria Cinzaverde por nada no mundo.',
              en: 'I came here with no choice, running from bankruptcy... yet today I would not trade Cinzaverde for anything in the world.',
            },
            affinityDelta: { npcId: 'vespera', amount: 22 },
            nextNodeId: 'arc_r1',
          },
        ],
      },
      arc_r1: {
        id: 'arc_r1',
        speakerId: 'vespera',
        expression: 'happy',
        text: {
          'pt-BR':
            'Que a Bruma proteja cada colheita e cada noite na sua varanda, guardião(ã) de Raiz-Funda. Este vale agora é seu tanto quanto você é dele.',
          en: 'May the Mist guard every harvest and every evening on your porch, keeper of Deep-Root. This valley is yours now as deeply as you belong to it.',
        },
        nextNodeId: null,
      },
    };
  }

  // Mercador das Sombras (shadow_merchant)
  if (storyAct === 1) {
    return {
      arc_open: {
        id: 'arc_open',
        speakerId: 'shadow_merchant',
        expression: 'dark',
        text: {
          'pt-BR':
            'Heh... bolsos vazios e cheiro de dívida da capital? Você desceu até os Esgotos cedo demais, {name}. Está desesperado por ouro rápido?',
          en: 'Heh... empty pockets and the stench of capital debt? You climbed down into the Sewers early, {name}. Desperate for fast gold?',
        },
        choices: [
          {
            archetype: 'pragmatic',
            text: {
              'pt-BR': 'Assim que eu quitar minhas dívidas, talvez eu vá embora. Mostre o que tem.',
              en: 'Once I clear my debts, I might leave. Show me what you have.',
            },
            affinityDelta: { npcId: 'shadow_merchant', amount: 12 },
            nextNodeId: 'arc_r1',
          },
          {
            archetype: 'sarcastic',
            text: {
              'pt-BR': 'Só estou aqui porque perdi tudo na cidade. Não tenho medo de uns canos escuros.',
              en: "I'm only here because I lost everything in the city. Dark pipes don't scare me.",
            },
            affinityDelta: { npcId: 'shadow_merchant', amount: 14 },
            nextNodeId: 'arc_r2',
          },
        ],
      },
      arc_r1: {
        id: 'arc_r1',
        speakerId: 'shadow_merchant',
        expression: 'dark',
        text: {
          'pt-BR':
            'Gosto de gente pragmática. Pegue minhas sementes proibidas ou minha Adaga das Sombras... mas aviso: quem cava fundo em Cinzaverde acaba criando raízes sem perceber.',
          en: 'I like pragmatic clients. Take my forbidden seeds or my Shadow Dagger... yet fair warning: anyone who digs deep in Cinzaverde ends up growing roots without realizing it.',
        },
        nextNodeId: null,
      },
      arc_r2: {
        id: 'arc_r2',
        speakerId: 'shadow_merchant',
        expression: 'dark',
        text: {
          'pt-BR':
            'Coragem nascida da falência... excelente tempero para negócios. Volte sempre que quiser atalhos que a Prefeitura não aprova.',
          en: 'Courage forged in bankruptcy... fine seasoning for business. Return whenever you want shortcuts Town Hall disapproves of.',
        },
        nextNodeId: null,
      },
    };
  }
  if (storyAct === 2) {
    return {
      arc_open: {
        id: 'arc_open',
        speakerId: 'shadow_merchant',
        expression: 'dark',
        text: {
          'pt-BR':
            'Ora, ora... a bolsa tilinta mais pesada agora, {name}. Já juntou o bastante para fugir de volta à capital, ou Cinzaverde finalmente fisgou você?',
          en: 'Well, well... your purse jingles heavier now, {name}. Saved enough to flee back to the capital, or did Cinzaverde finally hook you?',
        },
        choices: [
          {
            archetype: 'empathetic',
            text: {
              'pt-BR': 'A cidade grande parece tão distante agora... e ainda tenho muito o que descobrir aqui.',
              en: 'The big city feels so far away now... and I still have plenty left to uncover here.',
            },
            affinityDelta: { npcId: 'shadow_merchant', amount: 16 },
            nextNodeId: 'arc_r1',
          },
        ],
      },
      arc_r1: {
        id: 'arc_r1',
        speakerId: 'shadow_merchant',
        expression: 'dark',
        text: {
          'pt-BR':
            'Heh... eu sabia. Ninguém abandona um vale cheio de segredos depois de sentir o gosto da liberdade.',
          en: 'Heh... I knew it. Nobody walks away from a valley full of secrets once they taste true freedom.',
        },
        nextNodeId: null,
      },
    };
  }
  return {
    arc_open: {
      id: 'arc_open',
      speakerId: 'shadow_merchant',
      expression: 'dark',
      text: {
        'pt-BR':
          'Veja só, {name}: chegou falido procurando fuga e virou lenda viva até aqui nos túneis. Afinal, quem venceu a aposta — a cidade ou o sítio?',
        en: 'Look at you, {name}: arrived broke looking for an exit and became a living legend even down in these tunnels. Who won the wager—the city or the farm?',
      },
      choices: [
        {
          archetype: 'empathetic',
          text: {
            'pt-BR':
              'Eu vim para cá sem escolha, fugindo da falência... mas hoje não trocaria Cinzaverde por nada no mundo.',
            en: 'I came here with no choice, fleeing bankruptcy... yet today I would not trade Cinzaverde for anything in the world.',
          },
          affinityDelta: { npcId: 'shadow_merchant', amount: 20 },
          nextNodeId: 'arc_r1',
        },
      ],
    },
    arc_r1: {
      id: 'arc_r1',
      speakerId: 'shadow_merchant',
      expression: 'dark',
      text: {
        'pt-BR':
          'Heh... confesso que até eu respeito isso. Um brinde silencioso ao verdadeiro lar que você ergueu sobre a névoa, {name}.',
        en: 'Heh... I admit even I respect that. A quiet toast to the true home you raised above the mist, {name}.',
      },
      nextNodeId: null,
    },
  };
}

// ============================================================================
// PHASE 3D — HEART SCENES (4, 6 & 8 HEARTS) FOR ROMANCEABLE VILLAGERS
// Integrated with the protagonist's emotional arc (Bankruptcy -> Reluctance -> True Home).
// INVIOLABLE RULE: Dr. Zenon Arquimedes ('henrique') & Nurse Josélia ('joselia') NEVER have romance
// between each other — any reference to the Clinic remains strictly professional & friendly.
// ============================================================================

export type HeartEventTier = 4 | 6 | 8;

interface HeartSceneCopy {
  open: Record<Language, string>;
  choiceA: Record<Language, string>;
  choiceB: Record<Language, string>;
  replyA: Record<Language, string>;
  replyB: Record<Language, string>;
}

const HEART_SCENE_SCRIPTS: Partial<Record<NpcId, Record<HeartEventTier, HeartSceneCopy>>> = {
  joselia: {
    4: {
      open: {
        'pt-BR':
          '♥ [Amizade · 4 Corações] Separei um chá de lavanda na varanda da Clínica, {name}. Quando você chegou aqui, seus olhos carregavam um cansaço imenso da cidade... Hoje vejo um sorriso sincero quando fala da fazenda!',
        en: '♥ [Friendship · 4 Hearts] I brewed lavender tea on the Clinic porch, {name}. When you first arrived, your eyes carried such heavy city exhaustion... Today I see a genuine smile whenever you talk about the farm!',
      },
      choiceA: {
        'pt-BR': 'O carinho de você, do Rildo e dos meninos me acolheu desde o início, Josélia.',
        en: 'The warmth from you, Rildo, and the boys welcomed me from day one, Josélia.',
      },
      choiceB: {
        'pt-BR': 'Cinzaverde realmente virou o meu lar graças a amigos como você.',
        en: 'Cinzaverde truly became my home thanks to good friends like you.',
      },
      replyA: {
        'pt-BR':
          'Que alegria ouvir isso, {name}! Eu e o Dr. Zenon Arquimedes trabalhamos duro como parceiros na Clínica, e lá em casa o Rildo sempre fala bem de você. Venha tomar café conosco quando quiser!',
        en: 'What joy to hear that, {name}! Dr. Zenon Arquimedes and I work hard as partners at the Clinic, and back home Rildo always speaks fondly of you. Come over for coffee anytime!',
      },
      replyB: {
        'pt-BR':
          'Que lindo ouvir isso! Às vezes a vida tira o chão da gente na cidade só para nos plantar onde realmente vamos florescer.',
        en: 'How lovely to hear that! Sometimes life pulls the city floor out from under us just to plant us where we will truly bloom.',
      },
    },
    6: {
      open: {
        'pt-BR':
          '♥ [Amizade · 6 Corações] {name}, ontem passei pela Praça com o Rildo, o Samuel e o Matheus Henrique observando as luzes da sua fazenda ao entardecer. Que orgulho ver como Raiz-Funda ganhou vida!',
        en: '♥ [Friendship · 6 Hearts] {name}, yesterday I strolled through the Square with Rildo, Samuel, and Matheus Henrique watching your farm lights glow at dusk. How proud we are to see Deep-Root Farm thriving!',
      },
      choiceA: {
        'pt-BR': 'A família de vocês é um exemplo lindo para toda Cinzaverde, Josélia.',
        en: 'Your family is such a wonderful inspiration for all of Cinzaverde, Josélia.',
      },
      choiceB: {
        'pt-BR': 'Qualquer dia levo frutas frescas para o jantar na Casa Fernandes!',
        en: 'I will bring fresh farm fruit over for dinner at the Fernandes house soon!',
      },
      replyA: {
        'pt-BR':
          'Obrigada de coração, {name}! Você já é oficialmente amigo(a) de honra da Família Fernandes!',
        en: 'Thank you wholeheartedly, {name}! You are officially an honorary friend of the Fernandes Family!',
      },
      replyB: {
        'pt-BR':
          'Combinadíssimo! O Matheus Henrique vai adorar mostrar o kit de estetoscópio dele para você!',
        en: 'It is a deal! Matheus Henrique will be thrilled to show you his junior stethoscope kit!',
      },
    },
    8: {
      open: {
        'pt-BR':
          '♥ [Amizade Plena · 8 Corações] {name}, lembra da pessoa cansada que chegou aqui no primeiro dia? Hoje você é um dos maiores amigos que nossa família já teve em Cinzaverde!',
        en: '♥ [True Friendship · 8 Hearts] {name}, remember the exhausted newcomer from day one? Today you are one of the dearest friends our family has ever had in Cinzaverde!',
      },
      choiceA: {
        'pt-BR': 'Obrigado(a) por cuidar de toda a vila com tanta dedicação, Enfermeira Josélia Fernandes!',
        en: 'Thank you for caring for the whole village with such dedication, Nurse Josélia Fernandes!',
      },
      choiceB: {
        'pt-BR': 'Sempre podem contar comigo para o que a Clínica e sua família precisarem.',
        en: 'You can always count on me for anything the Clinic or your family needs.',
      },
      replyA: {
        'pt-BR':
          'Que Deus abençoe sempre a sua colheita e o seu caminho, {name}! Amigos de verdade como você são o maior tesouro de Cinzaverde!',
        en: 'May your harvests and path always be blessed, {name}! True friends like you are Cinzaverde’s greatest treasure!',
      },
      replyB: {
        'pt-BR':
          'Já imagino nossas manhãs juntos tomando chá na varanda da fazenda... Estarei esperando seu pedido com o coração radiante!',
        en: 'I can already picture our mornings together sipping tea on the farmhouse porch... I will be waiting for your proposal with a radiant heart!',
      },
    },
  },
  samira: {
    4: {
      open: {
        'pt-BR':
          '♥ [Cena de 4 Corações] Senta aqui nessa cadeira de veludo, {name}! Eu também fugi de uma cidade grande que sufocava meus sonhos. Ver você erguer Raiz-Funda do zero me faz torcer por você todos os dias!',
        en: '♥ [4-Heart Scene] Sit right here in this velvet chair, {name}! I also fled a big city that suffocated my dreams. Watching you raise Deep-Root from scratch makes me cheer for you every single day!',
      },
      choiceA: {
        'pt-BR': 'Seu brilho e sua coragem me deram forças quando eu queria desistir, Samira.',
        en: 'Your radiance and courage gave me strength when I wanted to give up, Samira.',
      },
      choiceB: {
        'pt-BR': 'Nós dois provamos que recomeçar em Cinzaverde vale cada esforço.',
        en: 'Both of us proved that starting over in Cinzaverde is worth every effort.',
      },
      replyA: {
        'pt-BR':
          'Aiii, não me faz borrar a maquiagem, meu bem! Você chegou todo(a) desconfiado(a) e hoje ilumina essa vila inteira!',
        en: 'Ohhh, do not make me smudge my makeup, sweetheart! You arrived so guarded and today you light up this whole town!',
      },
      replyB: {
        'pt-BR':
          'Fato absoluto! E agora que encontramos esse refúgio, ninguém tira a nossa paz — nem a nossa sintonia!',
        en: 'Absolute truth! And now that we found this haven, nobody can take away our peace—or our chemistry!',
      },
    },
    6: {
      open: {
        'pt-BR':
          '♥ [Cena de 6 Corações] Fechei o salão mais cedo só para ver o pôr do sol com você, {name}. Entre flores de bruma e risadas, percebi que meu coração escolheu ficar onde você está.',
        en: '♥ [6-Heart Scene] I closed the salon early just to watch the sunset with you, {name}. Amid mist flowers and laughter, I realized my heart chose to stay wherever you are.',
      },
      choiceA: {
        'pt-BR': 'Estar perto de você é a melhor parte dos meus dias em Cinzaverde.',
        en: 'Being near you is the brightest part of my days in Cinzaverde.',
      },
      choiceB: {
        'pt-BR': 'Você transformou um recomeço solitário em alegria pura, Samira.',
        en: 'You turned a lonely fresh start into pure joy, Samira.',
      },
      replyA: {
        'pt-BR':
          'Que declaração estupenda, {name}! Segure minha mão — quero viver mil estações ao seu lado!',
        en: 'What a stupendous confession, {name}! Hold my hand—I want to live a thousand seasons beside you!',
      },
      replyB: {
        'pt-BR':
          'E você transformou meu salão num lar ainda mais feliz. Meu coração é todo seu!',
        en: 'And you turned my salon into an even happier home. My heart is all yours!',
      },
    },
    8: {
      open: {
        'pt-BR':
          '♥ [Cena de 8 Corações] {name}, se alguém dissesse que aquela carta de herança traria o amor da minha vida para Cinzaverde, eu aplaudiria de pé! Com a Casa Reformada pronta e o Amuleto de Compromisso, você quer dividir o mesmo teto comigo?',
        en: '♥ [8-Heart Scene] {name}, if anyone told me that inheritance letter would bring the love of my life to Cinzaverde, I would give a standing ovation! With the Upgraded House and Commitment Amulet, will you share a home with me?',
      },
      choiceA: {
        'pt-BR': 'Sim, Samira! Você é o meu lar verdadeiro em Cinzaverde.',
        en: 'Yes, Samira! You are my true home in Cinzaverde.',
      },
      choiceB: {
        'pt-BR': 'Nossa casa na fazenda vai ser o lugar mais feliz e acolhedor do vale!',
        en: 'Our farmhouse will be the happiest, warmest home in the valley!',
      },
      replyA: {
        'pt-BR':
          'É o dia mais lindo da minha vida!! Pode preparar o Amuleto de Compromisso ou o pedido — vamos celebrar na frente de toda Cinzaverde!',
        en: 'This is the loveliest day of my life!! Prepare the Commitment Amulet or proposal—let us celebrate before all of Cinzaverde!',
      },
      replyB: {
        'pt-BR':
          'Já vou escolher o buquê de lírios da bruma! Meu coração transborda de amor por você, {name}!',
        en: 'I am already picking out our mist-lily bouquet! My heart overflows with love for you, {name}!',
      },
    },
  },
  vespera: {
    4: {
      open: {
        'pt-BR':
          '♥ [Cena de 4 Corações] Poucos ousam voltar ao Pântano da Bruma sem medo, {name}. Você chegou aqui ferido(a) pela falência na cidade, mas nunca me tratou como uma estranha. Isso quebrou um silêncio de muitos anos.',
        en: '♥ [4-Heart Scene] Few dare return to Mist Swamp without fear, {name}. You arrived wounded by bankruptcy in the city, yet never treated me as an outsider. That broke a silence of many years.',
      },
      choiceA: {
        'pt-BR': 'Sua magia e sua honestidade fazem o Pântano parecer um santuário, Vespera.',
        en: 'Your magic and honesty make the Swamp feel like a sanctuary, Vespera.',
      },
      choiceB: {
        'pt-BR': 'Nós dois sabemos o que é ser subestimado — e como renascer mais forte.',
        en: 'We both know what it is to be underestimated—and how to rise stronger.',
      },
      replyA: {
        'pt-BR':
          'Heh... cuidado com palavras tão doces perto do meu caldeirão, {name}. Ainda acaba enfeitiçando a própria bruxa.',
        en: 'Heh... careful with words so sweet near my cauldron, {name}. You might end up enchanting the witch herself.',
      },
      replyB: {
        'pt-BR':
          'As raízes antigas não mentem. Há uma chama rara em você — e ela aquece até a névoa mais fria.',
        en: 'The ancient roots do not lie. There is a rare flame inside you—and it warms even the coldest mist.',
      },
    },
    6: {
      open: {
        'pt-BR':
          '♥ [Cena de 6 Corações] Os vagalumes do Pântano só acendem em dourado quando dois espíritos entram em ressonância, {name}. Olhe ao redor... eles estão brilhando por você. E, confesso, por nós dois.',
        en: '♥ [6-Heart Scene] Swamp fireflies only burn gold when two spirits resonate, {name}. Look around... they are glowing for you. And, I confess, for both of us.',
      },
      choiceA: {
        'pt-BR': 'Não preciso de feitiço nenhum para saber que estou apaixonado(a) por você.',
        en: 'I need no spell to know I am falling in love with you.',
      },
      choiceB: {
        'pt-BR': 'Eu vim para o vale sem rumo, e encontrei você no coração da Bruma.',
        en: 'I came to this valley adrift, and found you in the heart of the Mist.',
      },
      replyA: {
        'pt-BR':
          'O selo esmeralda que chegou à sua porta trouxe muito mais que uma fazenda, {name}... Trouxe você até mim.',
        en: 'The emerald seal that slid beneath your door brought far more than a farm, {name}... It brought you to me.',
      },
      replyB: {
        'pt-BR':
          'Então prometa voltar sempre antes da meia-noite — meu coração agora guarda uma lanterna acesa só para o seu nome.',
        en: 'Then promise to return often before midnight—my heart now keeps a lantern lit solely for your name.',
      },
    },
    8: {
      open: {
        'pt-BR':
          '♥ [Cena de 8 Corações] Li todas as cartas da Bruma, {name}, e nenhuma previu a felicidade que sinto ao seu lado. Se a Casa Reformada em Raiz-Funda tiver espaço para meus frascos e meu coração, basta trazer o Amuleto de Compromisso.',
        en: '♥ [8-Heart Scene] I have read every card of the Mist, {name}, yet none foretold the happiness I feel beside you. If your Upgraded Farmhouse has room for my vials and my heart, simply bring the Commitment Amulet.',
      },
      choiceA: {
        'pt-BR': 'Raiz-Funda só será completa com você lá dentro, Vespera.',
        en: 'Deep-Root will only be complete with you inside it, Vespera.',
      },
      choiceB: {
        'pt-BR': 'Quero envelhecer sob as estrelas de Cinzaverde ao seu lado.',
        en: 'I want to grow old beneath Cinzaverde’s stars beside you.',
      },
      replyA: {
        'pt-BR':
          'Então que a Bruma testemunhe nossa promessa! Diga a hora, {name}, e selaremos nosso casamento diante de todo o vale!',
        en: 'Then let the Mist witness our vow! Name the hour, {name}, and we shall seal our wedding before the entire valley!',
      },
      replyB: {
        'pt-BR':
          'Nunca imaginei trocar minha solidão por um lar... mas por você, eu escolheria essa fazenda em todas as vidas.',
        en: 'I never imagined trading my solitude for a home... yet for you, I would choose this farm in every lifetime.',
      },
    },
  },
  marcos: {
    4: {
      open: {
        'pt-BR':
          '♥ [Cena de 4 Corações] Olha essas plantas na minha bancada, {name}. No primeiro dia você olhava para o sítio abandonado com desânimo... Hoje, ver cada telhado e viga que erguemos juntos me dá um orgulho danado de você!',
        en: '♥ [4-Heart Scene] Look at these blueprints on my desk, {name}. On day one you looked at that overgrown farm in despair... Today, seeing every beam and roof we raised together makes me fiercely proud of you!',
      },
      choiceA: {
        'pt-BR': 'Você acreditou no meu recomeço antes mesmo de eu acreditar, Marcos.',
        en: 'You believed in my fresh start even before I believed in it myself, Marcos.',
      },
      choiceB: {
        'pt-BR': 'Cada obra ficou mais bonita porque construímos juntos.',
        en: 'Every build turned out better because we built it side by side.',
      },
      replyA: {
        'pt-BR':
          'Haha, bom engenheiro reconhece fundação firme de longe! E você tem o coração mais forte de todo esse vale.',
        en: 'Haha, a good engineer spots a solid foundation from miles away! And you have the strongest heart in this entire valley.',
      },
      replyB: {
        'pt-BR':
          'Verdade... confesso que quando desenho as reformas da sua casa, às vezes me pego imaginando como seria morar num lugar tão vivo assim.',
        en: 'True... I admit when I draft your house renovations, I sometimes catch myself imagining what it would be like living somewhere so full of life.',
      },
    },
    6: {
      open: {
        'pt-BR':
          '♥ [Cena de 6 Corações] Larguei o esquadro mais cedo hoje, {name}. Fiquei pensando em como minha oficina era silenciosa antes de você aparecer trazendo madeira, sonhos e essa vontade de vencer.',
        en: '♥ [6-Heart Scene] I put down my drafting square early today, {name}. I kept thinking how quiet my workshop used to be before you started showing up with timber, dreams, and that determination to thrive.',
      },
      choiceA: {
        'pt-BR': 'Adoro passar na sua oficina mesmo quando não preciso de nenhuma obra, Marcos.',
        en: 'I love stopping by your workshop even when I do not need a single build, Marcos.',
      },
      choiceB: {
        'pt-BR': 'Você construiu um espaço enorme dentro do meu coração também.',
        en: 'You built a huge space inside my heart too.',
      },
      replyA: {
        'pt-BR':
          'Hehe, eu sabia! E sempre guardo café fresco e um sorriso especial esperando você abrir aquela porta.',
        en: 'Hehe, I knew it! And I always keep fresh coffee and a special smile waiting for you to open that door.',
      },
      replyB: {
        'pt-BR':
          'Olha, eu entendo de vigas e alicerces, mas você derrubou todas as minhas defesas, {name}. Estou completamente apaixonado por você!',
        en: 'Look, I know beams and foundations, yet you knocked down every one of my walls, {name}. I am completely in love with you!',
      },
    },
    8: {
      open: {
        'pt-BR':
          '♥ [Cena de 8 Corações] {name}, a Casa Reformada da Fazenda é a obra mais bonita que já assinei na vida — mas falta uma coisa para o projeto ficar perfeito: nós dois morando nela juntos. Quando trouxer o Amuleto de Compromisso, meu "sim" está garantido!',
        en: '♥ [8-Heart Scene] {name}, your Upgraded Farmhouse is the finest work I have ever signed—yet one thing is missing to make the blueprint complete: both of us living there together. Whenever you bring the Commitment Amulet, my "yes" is guaranteed!',
      },
      choiceA: {
        'pt-BR': 'Quero construir o resto da minha vida ao seu lado, Marcos!',
        en: 'I want to build the rest of my life beside you, Marcos!',
      },
      choiceB: {
        'pt-BR': 'Vim para Cinzaverde sem nada e ganhei o maior amor do mundo.',
        en: 'I came to Cinzaverde with nothing and gained the greatest love in the world.',
      },
      replyA: {
        'pt-BR':
          'Combinado, meu amor! Pode fazer o pedido ou entregar o Amuleto — vamos celebrar nosso casamento com toda Cinzaverde!',
        en: 'Deal, my love! Make the proposal or hand over the Amulet—let us celebrate our wedding with all of Cinzaverde!',
      },
      replyB: {
        'pt-BR':
          'Eu que tive sorte daquela carta trazer você até a minha porta. Prometo cuidar do nosso lar e da nossa família para sempre!',
        en: 'I am the lucky one that letter brought you to my door. I promise to care for our home and family forever!',
      },
    },
  },
  henrique: {
    4: {
      open: {
        'pt-BR':
          '♥ [Cena de 4 Corações] Boa tarde, {name}. Terminei meu plantão e organizei os prontuários com minha colega Enfermeira Josélia. Queria dizer que seus exames e sua disposição mudaram da água para o vinho desde que deixou o estresse da cidade para trás.',
        en: '♥ [4-Heart Scene] Good afternoon, {name}. I just wrapped my shift and filed charts with my colleague Nurse Josélia. I wanted to say your vitality has transformed completely since you left city stress behind.',
      },
      choiceA: {
        'pt-BR': 'Conversar com você sempre traz paz, Dr. Zenon.',
        en: 'Talking with you always brings me peace, Dr. Zenon.',
      },
      choiceB: {
        'pt-BR': 'O ar do sítio — e saber que você cuida tão bem deste vale — me fez bem.',
        en: 'The farm air—and knowing how deeply you care for this valley—healed me.',
      },
      replyA: {
        'pt-BR':
          'Confesso que sou reservado demais com quase todos, {name}... mas com você, até meus cadernos sobre a Bruma parecem menos solitários.',
        en: 'I admit I am overly guarded around almost everyone, {name}... yet with you, even my journals on the Mist feel far less lonely.',
      },
      replyB: {
        'pt-BR':
          'Fico genuinamente feliz. Como médico, recomendo continuar cuidando da terra — e, pessoalmente, espero vê-lo(a) muito mais vezes fora do consultório.',
        en: 'I am genuinely glad. As a doctor, I prescribe tending the earth—and personally, I hope to see much more of you outside the clinic.',
      },
    },
    6: {
      open: {
        'pt-BR':
          '♥ [Cena de 6 Corações] {name}, deixei o jaleco na Clínica hoje. Passei anos obcecado em decifrar a Bruma para fugir do meu próprio silêncio... até conhecer alguém que chegou sem nada e teve coragem de recomeçar de peito aberto.',
        en: '♥ [6-Heart Scene] {name}, I left my coat at the Clinic today. I spent years obsessed with decoding the Mist to hide from my own silence... until I met someone who arrived with nothing and had the courage to start over with an open heart.',
      },
      choiceA: {
        'pt-BR': 'Você não precisa carregar seus segredos sozinho, Zenon. Estou aqui.',
        en: 'You do not have to carry your secrets alone, Zenon. I am right here.',
      },
      choiceB: {
        'pt-BR': 'Acho que meu coração bate muito mais forte perto de você.',
        en: 'I think my heart beats a lot faster whenever I am close to you.',
      },
      replyA: {
        'pt-BR':
          'Escutar você me chamar apenas de Zenon faz meu pulso acelerar, {name}... Obrigado por enxergar quem eu sou além da pesquisa.',
        en: 'Hearing you call me simply Zenon makes my pulse race, {name}... Thank you for seeing who I am beyond the research.',
      },
      replyB: {
        'pt-BR':
          'Diagnóstico confirmado... porque o meu está exatamente igual. Quero estar ao seu lado de verdade, {name}.',
        en: 'Diagnosis confirmed... because mine is doing the exact same thing. I truly want to be by your side, {name}.',
      },
    },
    8: {
      open: {
        'pt-BR':
          '♥ [Cena de 8 Corações] {name}, a ciência explica quase tudo na Bruma, mas não explica a calma profunda que sinto quando entro na sua fazenda. Se um dia me entregar o Amuleto de Compromisso na nossa Casa Reformada, eu direi "sim" sem hesitar.',
        en: '♥ [8-Heart Scene] {name}, science explains almost everything in the Mist, yet cannot explain the deep peace I feel stepping onto your farm. If you ever offer me the Commitment Amulet with our Upgraded House ready, I will say "yes" without hesitation.',
      },
      choiceA: {
        'pt-BR': 'Quero compartilhar minha casa e minha vida com você, Zenon.',
        en: 'I want to share my home and my life with you, Zenon.',
      },
      choiceB: {
        'pt-BR': 'Você transformou Cinzaverde no meu lar definitivo.',
        en: 'You turned Cinzaverde into my forever home.',
      },
      replyA: {
        'pt-BR':
          'E eu quero acordar cada manhã ao seu lado em Raiz-Funda, {name}. Sempre que estiver pronto(a), celebraremos nosso casamento diante de toda a vila!',
        en: 'And I want to wake every morning beside you at Deep-Root, {name}. Whenever you are ready, we will celebrate our wedding before the whole village!',
      },
      replyB: {
        'pt-BR':
          'Você também me deu um lar verdadeiro, {name}. Meu coração pertence a você — hoje e em todas as estações que virão.',
        en: 'You gave me a true home too, {name}. My heart belongs to you—today and in every season to come.',
      },
    },
  },
};

export function buildHeartEventDialogue(
  npcId: NpcId,
  tier: HeartEventTier
): Record<string, DialogueNode> {
  const custom = HEART_SCENE_SCRIPTS[npcId]?.[tier];
  const npcNamePt = NPC_CATALOG[npcId]?.names['pt-BR'] ?? npcId;
  const npcNameEn = NPC_CATALOG[npcId]?.names.en ?? npcId;

  const fallback: Record<HeartEventTier, HeartSceneCopy> = {
    4: {
      open: {
        'pt-BR': `♥ [Cena de 4 Corações] Sabe, {name}, quando você chegou da cidade carregando o peso da falência, eu temia que fosse embora na primeira semana. Mas ver o carinho que você dedica a Raiz-Funda me conquistou de verdade.`,
        en: `♥ [4-Heart Scene] You know, {name}, when you first arrived from the city carrying the weight of ruin, I worried you might leave in the first week. Yet seeing the care you pour into Deep-Root truly won me over.`,
      },
      choiceA: {
        'pt-BR': `Sua companhia tornou Cinzaverde muito mais acolhedora, ${npcNamePt}.`,
        en: `Your company made Cinzaverde feel so much warmer, ${npcNameEn}.`,
      },
      choiceB: {
        'pt-BR': 'Eu também não imaginava encontrar alguém tão especial neste vale.',
        en: 'I never imagined meeting someone so special in this valley either.',
      },
      replyA: {
        'pt-BR':
          'Fico tão feliz em ouvir isso, {name}! Que venham muitas estações de conversas ao entardecer!',
        en: 'I am so happy to hear that, {name}! Here is to many seasons of twilight talks!',
      },
      replyB: {
        'pt-BR':
          'Meu coração ficou quentinho agora... Promete que não vai fugir de volta para a cidade cinzenta?',
        en: 'My heart just warmed right up... Promise you will not run back to the grey city?',
      },
    },
    6: {
      open: {
        'pt-BR': `♥ [Cena de 6 Corações] {name}, estive pensando muito em nós dois. Você chegou aqui relutante e acabou trazendo luz para a minha vida inteira. Eu realmente me apaixonei por você.`,
        en: `♥ [6-Heart Scene] {name}, I have been thinking a lot about the two of us. You arrived reluctantly and ended up bringing light into my entire life. I have truly fallen in love with you.`,
      },
      choiceA: {
        'pt-BR': `Eu sinto exatamente o mesmo por você, ${npcNamePt}!`,
        en: `I feel the exact same way about you, ${npcNameEn}!`,
      },
      choiceB: {
        'pt-BR': 'Quero construir memórias inesquecíveis ao seu lado em Cinzaverde.',
        en: 'I want to build unforgettable memories beside you in Cinzaverde.',
      },
      replyA: {
        'pt-BR':
          'Então não há mais segredo entre nós! Estar ao seu lado é o maior presente que esse vale já me deu.',
        en: 'Then there are no more secrets between us! Being beside you is the greatest gift this valley has ever given me.',
      },
      replyB: {
        'pt-BR':
          'Cada manhã na fazenda e cada passeio na Praça agora têm um brilho diferente porque temos um ao outro!',
        en: 'Every farm morning and every stroll through the Square shines differently now because we have each other!',
      },
    },
    8: {
      open: {
        'pt-BR': `♥ [Cena de 8 Corações] {name}, olhe tudo o que você construiu desde aquela noite chuvosa na cidade... Se a Casa Reformada da Fazenda estiver pronta e você trouxer o Amuleto de Compromisso, eu adoraria dividir meu lar e minha vida com você!`,
        en: `♥ [8-Heart Scene] {name}, look at everything you built since that rainy night in the city... If your Upgraded Farmhouse is ready and you bring the Commitment Amulet, I would love to share my home and life with you!`,
      },
      choiceA: {
        'pt-BR': `Você é o meu lar verdadeiro, ${npcNamePt}. Vamos nos casar!`,
        en: `You are my true home, ${npcNameEn}. Let us get married!`,
      },
      choiceB: {
        'pt-BR': 'Vou preparar a Casa Reformada e celebrar nosso amor diante de toda a vila!',
        en: 'I will prepare our Upgraded House and celebrate our love before the entire village!',
      },
      replyA: {
        'pt-BR':
          'Sim, mil vezes sim!! Entregue o Amuleto de Compromisso ou escolha Pedir em Casamento quando estiver pronto(a) — meu coração é seu para sempre!',
        en: 'Yes, a thousand times yes!! Present the Commitment Amulet or choose Propose whenever you are ready—my heart is yours forever!',
      },
      replyB: {
        'pt-BR':
          'Já sonho com nossas manhãs juntos na Fazenda Raiz-Funda e com o futuro da nossa família em Cinzaverde!',
        en: 'I already dream of our mornings together at Deep-Root Farm and the future of our family in Cinzaverde!',
      },
    },
  };

  const scene = custom ?? fallback[tier];

  return {
    heart_open: {
      id: 'heart_open',
      speakerId: npcId,
      expression: 'happy',
      text: scene.open,
      choices: [
        {
          archetype: 'empathetic',
          text: scene.choiceA,
          affinityDelta: { npcId, amount: 25 },
          nextNodeId: 'heart_r1',
        },
        {
          archetype: 'pragmatic',
          text: scene.choiceB,
          affinityDelta: { npcId, amount: 25 },
          nextNodeId: 'heart_r2',
        },
      ],
    },
    heart_r1: {
      id: 'heart_r1',
      speakerId: npcId,
      expression: 'happy',
      text: scene.replyA,
      nextNodeId: null,
    },
    heart_r2: {
      id: 'heart_r2',
      speakerId: npcId,
      expression: 'happy',
      text: scene.replyB,
      nextNodeId: null,
    },
  };
}

/**
 * 4 Secret Cult Infiltrators in Cinzaverde:
 * - Lucas Vento-Sul (Merchant)
 * - Prefeito Bartolomeu (Town Hall Official)
 * - Arthur Sombrio (Late-night regular)
 * - Vitor Vasconcelos (Reserved Municipal Accountant)
 * STRICT RULE: Dr. Zenon Arquimedes ('henrique'), Mateus ('mateus'), and Nurse Josélia Fernandes ('joselia')
 * are 100% OUTSIDE the cult!
 */
export const SECRET_CULT_NPC_IDS: readonly NpcId[] = [
  'lucas',
  'bartolomeu',
  'arthur',
  'vitor_vasconcelos',
];

export function isSecretCultNpc(npcId: NpcId): boolean {
  return SECRET_CULT_NPC_IDS.includes(npcId);
}

/**
 * Subtle behavioral clues for the 4 secret cult NPCs — they NEVER confess,
 * only losing patience abruptly before smoothing it over, or giving nervous excuses
 * when spotted alone near the sewer manhole late at night.
 */
export function buildSecretCultClueDialogue(
  npcId: NpcId,
  mode: 'impatient_slip' | 'late_night_sewer',
  counter: number
): Record<string, DialogueNode> {
  if (mode === 'late_night_sewer') {
    const excuses: Partial<Record<NpcId, Record<Language, string>>> = {
      lucas: {
        'pt-BR':
          'O que você faz aqui tão tarde, {name}?! ...Digo, só vim conferir uma entrega que atrasou perto deste bueiro. Nada demais! Volte para a fazenda.',
        en: 'What are you doing out this late, {name}?! ...I mean, I was just checking a delayed shipment near this manhole. Nothing to see! Head back to the farm.',
      },
      bartolomeu: {
        'pt-BR':
          'Humpf! Pare de me seguir pelas sombras! ...Ahem. Quero dizer, estou fazendo uma inspeção sanitária urgente nos bueiros municipais. Assunto estritamente burocrático!',
        en: 'Hmph! Stop creeping behind me! ...Ahem. That is, I am conducting an urgent municipal drainage inspection. Strictly bureaucratic business!',
      },
      arthur: {
        'pt-BR':
          'Cale-se, você quebrou minha concentração— ...Perdão, {name}. A bruma perto das grades do esgoto inspira versos noturnos. Esqueça que me viu aqui.',
        en: 'Silence, you broke my focus— ...Forgive me, {name}. The mist rising from these sewer grates inspires nocturnal verses. Forget you saw me here.',
      },
      vitor_vasconcelos: {
        'pt-BR':
          'Que atrevimento é esse, {name}?! ...Ahem. Perdão. Eu estava conferindo a auditoria hidráulica dos bueiros do Largo do Relógio. Não comente com a Mônica, ela se preocupa demais.',
        en: 'How dare you creep up like that, {name}?! ...Ahem. Pardon me. I was auditing the municipal sewer grates near Clock Square. Do not mention it to Mônica, she worries too much.',
      },
    };
    const chosen = excuses[npcId] ?? excuses.lucas!;
    return {
      clue: {
        id: 'clue',
        speakerId: npcId,
        expression: 'worried',
        text: chosen,
        choices: [
          {
            archetype: 'empathetic',
            text: {
              'pt-BR': 'Tudo bem, boa noite. Tenha cuidado andando sozinho a esta hora.',
              en: 'Alright, good night. Stay safe walking alone at this hour.',
            },
            moralityDelta: -4,
            nextNodeId: 'clue_kind',
          },
          {
            archetype: 'sarcastic',
            text: {
              'pt-BR': 'Não sou bobo. Todo mundo tem segredos sujos em Cinzaverde.',
              en: "I'm no fool. Everyone has filthy secrets in Cinzaverde.",
            },
            moralityDelta: 7,
            affinityDelta: { npcId, amount: -8 },
            nextNodeId: 'clue_harsh',
          },
        ],
      },
      clue_kind: {
        id: 'clue_kind',
        speakerId: npcId,
        expression: 'neutral',
        text: {
          'pt-BR': 'H-hm... obrigado. Agora vá descansar, a noite hoje está estranha.',
          en: 'H-hm... thank you. Now go get some rest, the night feels strange.',
        },
        nextNodeId: null,
      },
      clue_harsh: {
        id: 'clue_harsh',
        speakerId: npcId,
        expression: 'angry',
        text: {
          'pt-BR': 'Cuidado com onde enfia o nariz, {name}. Alguns segredos não gostam de curiosos.',
          en: 'Watch where you poke your nose, {name}. Some secrets do not care for meddlers.',
        },
        nextNodeId: null,
      },
    };
  }

  // Abrupt loss of patience during an ordinary daytime conversation before quickly disguising it
  const slips: Record<string, Array<Record<Language, string>>> = {
    lucas: [
      {
        'pt-BR':
          'Fale logo o que quer comprar, não tenho paciência para— ...Ah! Desculpe, {name}! Dormi muito mal esta noite. Em que posso ajudar?',
        en: 'Spit out what you want already, I have no patience for— ...Oh! Forgive me, {name}! I barely slept last night. How may I help?',
      },
      {
        'pt-BR':
          'Vocês fazem barulho demais por migalhas... Digo, que dia movimentado na loja! Precisa de sementes frescas?',
        en: 'You people fuss far too much over crumbs... I mean, what a lively day at the store! Need fresh seeds?',
      },
    ],
    bartolomeu: [
      {
        'pt-BR':
          'Chega dessas bobagens da vila, temos assuntos muito maiores sob— ...Ahem! Quero dizer, sob a mesa de tributos! Excelente dia, {name}.',
        en: 'Enough of this village drivel, we have far greater matters beneath— ...Ahem! Beneath the tax ledger, I mean! Splendid day, {name}.',
      },
      {
        'pt-BR':
          'Não me interrompa quando estou contando os minutos para o anoitecer! ...Perdão, são apenas prazos fiscais apertados.',
        en: 'Do not interrupt me while I count the minutes to nightfall! ...Pardon me, just tight fiscal deadlines.',
      },
    ],
    arthur: [
      {
        'pt-BR':
          'Afaste-se, sua voz irrita o silêncio do voto— ...Ah, {name}. Desculpe o tom áspero, eu estava recitando uma peça sombria de cor.',
        en: 'Step back, your voice mars the silence of the vow— ...Ah, {name}. Pardon my sharp tone, I was reciting a dark play from memory.',
      },
      {
        'pt-BR':
          'Por que as pessoas insistem em perguntar o que faço depois da meia-noite?! ...Esqueça. Apenas insônia poética.',
        en: 'Why do people keep asking what I do after midnight?! ...Forget it. Merely poetic insomnia.',
      },
    ],
    vitor_vasconcelos: [
      {
        'pt-BR':
          'Pare de desperdiçar meu tempo com conversa fiada, o ritual— ...Ahem! Quero dizer, o balancete trimestral não se fecha sozinho! Com licença, {name}.',
        en: 'Stop wasting my time with idle chatter, the ritual— ...Ahem! The quarterly ledger will not balance itself! Excuse me, {name}.',
      },
      {
        'pt-BR':
          'Não me olhe assim! Todo mundo nesta praça deveria cuidar da própria vida... Perdão, {name}. Muitos impostos para calcular hoje.',
        en: 'Do not stare at me like that! Everyone on this square should mind their own business... Forgive me, {name}. Too many tax filings today.',
      },
    ],
  };
  const pool = slips[npcId] ?? slips.lucas;
  const chosen = pool[counter % pool.length];
  return {
    slip: {
      id: 'slip',
      speakerId: npcId,
      expression: 'angry',
      text: chosen,
      choices: [
        {
          archetype: 'empathetic',
          text: {
            'pt-BR': 'Sem problemas, espero que consiga descansar melhor hoje.',
            en: 'No worries, I hope you get better rest tonight.',
          },
          moralityDelta: -4,
          affinityDelta: { npcId, amount: 4 },
          nextNodeId: 'slip_ok',
        },
        {
          archetype: 'sarcastic',
          text: {
            'pt-BR': 'Que grosseria. Não venha descontar seu mau humor em mim.',
            en: "How rude. Don't take your foul mood out on me.",
          },
          moralityDelta: 7,
          affinityDelta: { npcId, amount: -6 },
          nextNodeId: 'slip_cold',
        },
      ],
    },
    slip_ok: {
      id: 'slip_ok',
      speakerId: npcId,
      expression: 'neutral',
      text: {
        'pt-BR': 'Sim... obrigado pela compreensão. Tenha um bom dia.',
        en: 'Yes... thank you for understanding. Have a good day.',
      },
      nextNodeId: null,
    },
    slip_cold: {
      id: 'slip_cold',
      speakerId: npcId,
      expression: 'dark',
      text: {
        'pt-BR': 'Hmph. Então não desperdice mais o meu tempo.',
        en: 'Hmph. Then waste no more of my time.',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Shadow Merchant secret Pentagram Key dialogue (triggered at 100% friendship + Maldade > 80%).
 */
export function buildShadowMerchantPentagramKeyDialogue(): Record<string, DialogueNode> {
  return {
    key_1: {
      id: 'key_1',
      speakerId: 'shadow_merchant',
      expression: 'dark',
      text: {
        'pt-BR':
          'Shhh... chegue mais perto, {name}. Você conquistou minha confiança total — e o cheiro de sangue e sombras que o acompanha à noite não mente.',
        en: 'Shhh... step closer, {name}. You have earned my complete trust—and the scent of blood and shadows following you at night does not lie.',
      },
      nextNodeId: 'key_2',
    },
    key_2: {
      id: 'key_2',
      speakerId: 'shadow_merchant',
      expression: 'dark',
      text: {
        'pt-BR':
          'Os fantasmas e demônios noturnos já reconhecem seu nome. Pegue isto em silêncio: a Chave do Pentagrama. O portão de ferro ali adiante agora abrirá para você.',
        en: 'The night ghosts and flying demons already know your name. Take this quietly: the Pentagram Key. The iron gate yonder will now open for you.',
      },
      choices: [
        {
          archetype: 'pragmatic',
          text: {
            'pt-BR': 'Pegar a Chave do Pentagrama e entrar no culto secreto.',
            en: 'Take the Pentagram Key and claim passage to the secret cult.',
          },
          moralityDelta: 6,
          customActionId: 'grant_pentagram_key',
          nextNodeId: 'key_3',
        },
      ],
    },
    key_3: {
      id: 'key_3',
      speakerId: 'shadow_merchant',
      expression: 'dark',
      text: {
        'pt-BR':
          'Lembre-se: lá em cima na vila, ninguém jamais admite quem serve sob o pentagrama. Só os olhos atentos reconhecem os nossos.',
        en: 'Remember: up in the village, no one ever admits who serves beneath the pentagram. Only watchful eyes recognize our own.',
      },
      nextNodeId: null,
    },
  };
}

export function buildPentagramGateLockedDialogue(meetsCriteria: boolean): Record<string, DialogueNode> {
  return {
    locked: {
      id: 'locked',
      speakerId: 'shadow_merchant',
      speakerNameOverride: { 'pt-BR': 'Portão do Pentagrama', en: 'Pentagram Gate' },
      expression: 'dark',
      text: meetsCriteria
        ? {
            'pt-BR':
              'O selo carmesim vibra com a escuridão em você. O Mercador das Sombras faz um gesto discreto para você falar com ele.',
            en: 'The crimson seal hums with the darkness inside you. The Shadow Merchant subtly motions for you to speak with him.',
          }
        : {
            'pt-BR':
              'Um portão de ferro selado por um símbolo antigo. O Mercador das Sombras finge não ouvir quando você pergunta sobre ele.',
            en: 'An iron gate sealed by an ancient symbol. The Shadow Merchant pretends not to hear when you ask about it.',
          },
      nextNodeId: null,
    },
  };
}

export function buildCultAltarDialogue(signedPacts: string[]): Record<string, DialogueNode> {
  const hasGold = signedPacts.includes('pact_gold');
  const hasHarvest = signedPacts.includes('pact_harvest');
  const hasShadow = signedPacts.includes('pact_shadow');

  const choices: DialogueChoice[] = [];
  if (!hasGold) {
    choices.push({
      archetype: 'sarcastic',
      text: {
        'pt-BR': 'Pacto da Ganância (+1.200 Ouro imediato · sela sua alma às sombras)',
        en: 'Pact of Greed (+1,200 Gold immediately · binds your soul to shadow)',
      },
      moralityDelta: 15,
      customActionId: 'cult_pact_gold',
      nextNodeId: 'altar_sealed',
    });
  }
  if (!hasHarvest) {
    choices.push({
      archetype: 'pragmatic',
      text: {
        'pt-BR': 'Pacto da Colheita Carmesim (amadurece toda a fazenda na hora)',
        en: 'Pact of Crimson Harvest (instantly matures every crop on your farm)',
      },
      moralityDelta: 15,
      customActionId: 'cult_pact_harvest',
      nextNodeId: 'altar_sealed',
    });
  }
  if (!hasShadow) {
    choices.push({
      archetype: 'sarcastic',
      text: {
        'pt-BR': 'Pacto da Fúria Abissal (+35% Dano & +20% Velocidade hoje)',
        en: 'Pact of Abyssal Fury (+35% Damage & +20% Speed today)',
      },
      moralityDelta: 15,
      customActionId: 'cult_pact_shadow',
      nextNodeId: 'altar_sealed',
    });
  }
  choices.push({
    archetype: 'empathetic',
    text: {
      'pt-BR': 'Afastar-se do altar em silêncio',
      en: 'Step away from the altar in silence',
    },
    nextNodeId: 'altar_leave',
  });

  return {
    altar_open: {
      id: 'altar_open',
      speakerId: 'shadow_merchant',
      speakerNameOverride: { 'pt-BR': 'Lorde do Pentagrama', en: 'Lord of the Pentagram' },
      expression: 'dark',
      text: {
        'pt-BR':
          'AJOELHE-SE, {name}... O sangue vertido nos campos e a frieza do teu coração ecoaram até este salão. Que pacto desejas selar sob o pentagrama carmesim?',
        en: 'KNEEL, {name}... The blood spilled in the fields and the coldness of your heart echoed down to this hall. Which pact will you seal beneath the crimson pentagram?',
      },
      choices,
    },
    altar_sealed: {
      id: 'altar_sealed',
      speakerId: 'shadow_merchant',
      speakerNameOverride: { 'pt-BR': 'Lorde do Pentagrama', en: 'Lord of the Pentagram' },
      expression: 'dark',
      text: {
        'pt-BR':
          'ESTÁ SELADO. A chama escarlate aceita tua oferenda. Nossos irmãos infiltrados na vila acima observam tua ascensão nas trevas...',
        en: 'IT IS SEALED. The scarlet flame accepts your offering. Our hooded brethren up in the village watch your rise through the dark...',
      },
      nextNodeId: null,
    },
    altar_leave: {
      id: 'altar_leave',
      speakerId: 'shadow_merchant',
      speakerNameOverride: { 'pt-BR': 'Lorde do Pentagrama', en: 'Lord of the Pentagram' },
      expression: 'dark',
      text: {
        'pt-BR': 'O pentagrama espera. Quando quiseres mais poder, as chamas nunca se apagam.',
        en: 'The pentagram waits. Whenever you crave more power, the flames never die.',
      },
      nextNodeId: null,
    },
  };
}

export type CultHallRitualNpcId = 'bartolomeu' | 'valdir' | 'tenorio' | 'maria_helena';

export function buildCultHallMemberDialogue(
  npcId: CultHallRitualNpcId,
  visitIndex: number
): Record<string, DialogueNode> {
  const pools: Record<CultHallRitualNpcId, Array<Record<Language, string>>> = {
    bartolomeu: [
      {
        'pt-BR':
          '“A-ah, {name}?! Que surpresa... institucional! Isto aqui não é um ritual, de jeito nenhum! É uma... hum... vistoria extraordinária da rede de esgotos! Este pentagrama no chão é apenas um diagrama de zoneamento tributário em giz vermelho. Mantenha sigilo municipal, por favor!”',
        en: '“O-oh, {name}?! What an... institutional surprise! This is NOT a ritual, heaven forbid! It is an... ahem... extraordinary sewer-network inspection! This pentagram on the floor is merely a tax-zoning diagram in red chalk. Please maintain municipal confidentiality!”',
      },
      {
        'pt-BR':
          '“Fale baixo, {name}! Se a imprensa da Capital descobrir que a Prefeitura despacha decretos perto de um altar de obsidiana, meus índices de aprovação caem a zero! Vamos chamar isso de ‘audiência pública subterrânea’, combinado?”',
        en: '“Keep your voice down, {name}! If the Capital press learns Town Hall drafts decrees beside an obsidian altar, my approval ratings will plummet to zero! Let us call this an ‘underground public hearing’, deal?”',
      },
    ],
    valdir: [
      {
        'pt-BR':
          '“E-EU?! Não olhe para mim desse jeito, {name}!” *Valdir enfia às pressas um panfleto amarelo amassado no bolso do terno bege.* “Eu fui praticamente arrastado pelo ‘conselho’! Só vim trazer uns folhetos de... logística comunitária! Se alguém na igreja sonhar com isso, eu quebro outro celular hoje mesmo!”',
        en: '“M-ME?! Don’t look at me like that, {name}!” *Valdir frantically stuffs a crumpled yellow pamphlet into his beige suit pocket.* “I was practically dragged here by the ‘council’! I only brought flyers for... community logistics! If anyone at church hears of this, I’ll smash another phone today!”',
      },
      {
        'pt-BR':
          '“Olha, {name}, eu sou um homem de princípios... só que o ‘conselho’ da vila insiste nessas reuniões noturnas! Pegue aqui — não, espera, esse é o panfleto errado! Finja que me viu lá em cima na Praça, por favor!”',
        en: '“Look, {name}, I’m a man of principles... it’s just that the village ‘council’ insists on these late-night meetings! Here, take—no wait, wrong pamphlet! Just pretend you saw me upstairs in the Square, please!”',
      },
    ],
    tenorio: [
      {
        'pt-BR':
          '“Paz e... oh, céus, {name}!” *Padre Tenório ajeita o colarinho suando frio e fecha um pergaminho antigo.* “Não é o que parece! Os manuscritos apócrifos da fundação de Cinzaverde exigem estudo comparativo presencial... A luz destas velas carmesins ajuda muito na leitura do latim arcaico, juro!”',
        en: '“Peace and... oh heavens, {name}!” *Father Tenório tugs nervously at his collar and shuts an ancient scroll.* “It is not what it looks like! The apocryphal founding manuscripts of Cinzaverde demand on-site comparative study... These crimson candles greatly aid reading archaic Latin, I swear!”',
      },
      {
        'pt-BR':
          '“Acalme o coração, {name}. Conhecer os símbolos antigos é a única forma de manter os velhos pactos sob controle... mas, entre nós, prefiro que isto permaneça fora do sermão de domingo, sim?”',
        en: '“Steady your heart, {name}. Knowing the old symbols is the only way to keep ancient pacts in check... though strictly between us, I would rather keep this out of Sunday’s sermon, yes?”',
      },
    ],
    maria_helena: [
      {
        'pt-BR':
          '“Mas que susto, {name}! Baixe essa voz!” *Beata Maria Helena sacode a manga com aflição.* “E afaste essas botas daqui — passei horas engomando minha vestimenta para não manchar a batina com cera vermelha nem fuligem deste altar! Finja que não viu ninguém da diretoria aqui embaixo!”',
        en: '“Goodness, {name}, you startled me! Lower your voice!” *Devout Maria Helena frantically brushes off her sleeve.* “And keep those muddy boots back—I spent hours pressing my garments so I wouldn’t stain my cassock with red wax or altar soot! Pretend you saw no one from the parish board down here!”',
      },
      {
        'pt-BR':
          '“Olhe só a poeira deste salão! Eu só vim vigiar o que o Prefeito e o Padre estão aprontando — alguém precisa manter a compostura e proteger o tecido da batina enquanto rezam essas ladainhas esquisitas!”',
        en: '“Just look at the dust in this hall! I only came to keep an eye on what the Mayor and the Father are up to—someone has to keep proper decorum and protect a clean cassock while they chant these peculiar litanies!”',
      },
    ],
  };

  const list = pools[npcId];
  const chosen = list[visitIndex % list.length];
  return {
    start: {
      id: 'start',
      speakerId: npcId,
      expression: 'worried',
      text: chosen,
      nextNodeId: null,
    },
  };
}

export function buildCultMemberWhisperDialogue(index: number): Record<string, DialogueNode> {
  const lines: Array<Record<Language, string>> = [
    {
      'pt-BR':
        '“Sob o manto ninguém tem rosto, {name}... Três de nós caminham à luz do dia pela Praça de Cinzaverde. O médico e a enfermeira da clínica jamais dobraram os joelhos, mas outros já são nossos.”',
      en: '“Beneath the hood none have a face, {name}... Three of us walk in daylight across Cinzaverde Square. The clinic doctor and nurse never bent the knee, yet others already belong to us.”',
    },
    {
      'pt-BR':
        '“Quando a noite cai após as vinte horas, os espíritos e demônios do ar pressentem quem carrega a marca da escuridão. Não tema — eles apenas anunciam a nossa ordem.”',
      en: '“When night falls past eight, spirits and winged demons sense who bears the mark of darkness. Fear not—they merely herald our order.”',
    },
    {
      'pt-BR':
        '“A nova igreja ao lado da academia tenta dissipar nossa névoa com orações... Não pise naqueles bancos se quiser preservar o favor do altar.”',
      en: '“That new church beside the gym tries to scatter our mist with prayers... Stay off those pews if you wish to keep the altar’s favor.”',
    },
  ];
  const chosen = lines[index % lines.length];
  return {
    whisper: {
      id: 'whisper',
      speakerId: 'shadow_merchant',
      speakerNameOverride: { 'pt-BR': 'Encapuzado da Seita', en: 'Hooded Cultist' },
      expression: 'dark',
      text: chosen,
      nextNodeId: null,
    },
  };
}

export function buildEvangelicalChurchDialogue(
  mode: 'pew' | 'pulpit',
  prayedToday: boolean,
  counter: number
): Record<string, DialogueNode> {
  const sermons: Array<Record<Language, string>> = [
    {
      'pt-BR':
        '“A luz brilha nas trevas, e as trevas não a derrotaram. Mesmo quem errou o caminho pode recomeçar em paz hoje.”',
      en: '“The light shines in the darkness, and the darkness has not overcome it. Even those who strayed can begin anew in peace today.”',
    },
    {
      'pt-BR':
        '“Cuidar da terra, respeitar as criaturas e estender a mão ao próximo enche a alma de descanso verdadeiro.”',
      en: '“Tending the earth, respecting living creatures, and lending a hand to your neighbor fills the soul with true rest.”',
    },
    {
      'pt-BR':
        '“Não temas o terror da noite nem as sombras que rondam o vale; um coração sereno encontra abrigo seguro.”',
      en: '“Fear not the terror of night nor the shadows prowling the valley; a peaceful heart finds safe shelter.”',
    },
  ];
  const verse = sermons[counter % sermons.length];

  if (mode === 'pulpit') {
    return {
      pulpit: {
        id: 'pulpit',
        speakerId: 'livia',
        speakerNameOverride: { 'pt-BR': 'Púlpito da Igreja Evangélica', en: 'Evangelical Church Pulpit' },
        expression: 'happy',
        text: verse,
        choices: [
          {
            archetype: 'empathetic',
            text: {
              'pt-BR': 'Refletir em gratidão sobre a mensagem',
              en: 'Reflect in gratitude on the message',
            },
            customActionId: 'evangelical_pulpit_bless',
            nextNodeId: 'pulpit_done',
          },
          {
            archetype: 'pragmatic',
            text: {
              'pt-BR': 'Apenas observar em silêncio',
              en: 'Simply observe in silence',
            },
            nextNodeId: 'pulpit_quiet',
          },
        ],
      },
      pulpit_done: {
        id: 'pulpit_done',
        speakerId: 'livia',
        speakerNameOverride: { 'pt-BR': 'Igreja Evangélica', en: 'Evangelical Church' },
        expression: 'happy',
        text: {
          'pt-BR': 'Uma serenidade calorosa envolve o seu coração. Você se sente renovado para o dia.',
          en: 'A warm serenity wraps around your heart. You feel renewed for the day.',
        },
        nextNodeId: null,
      },
      pulpit_quiet: {
        id: 'pulpit_quiet',
        speakerId: 'livia',
        speakerNameOverride: { 'pt-BR': 'Igreja Evangélica', en: 'Evangelical Church' },
        expression: 'neutral',
        text: {
          'pt-BR': 'O salão de madeira permanece tranquilo e acolhedor.',
          en: 'The wooden sanctuary remains quiet and welcoming.',
        },
        nextNodeId: null,
      },
    };
  }

  return {
    pew: {
      id: 'pew',
      speakerId: 'livia',
      speakerNameOverride: { 'pt-BR': 'Igreja Evangélica', en: 'Evangelical Church' },
      expression: 'happy',
      text: {
        'pt-BR': prayedToday
          ? `${verse['pt-BR']}\n\nVocê já orou hoje, mas pode permanecer sentado em paz quanto tempo desejar.`
          : `${verse['pt-BR']}\n\nDeseja fazer uma oração silenciosa e ouvir a mensagem de paz?`,
        en: prayedToday
          ? `${verse.en}\n\nYou have already prayed today, yet you are welcome to sit here in peace as long as you wish.`
          : `${verse.en}\n\nWould you like to offer a quiet prayer and listen to the message of peace?`,
      },
      choices: [
        {
          archetype: 'empathetic',
          text: {
            'pt-BR': 'Orar e renovar o coração (restaura Energia e traz paz interior)',
            en: 'Pray and renew your heart (restores Energy and grants inner peace)',
          },
          customActionId: 'evangelical_pray',
          nextNodeId: 'pew_prayed',
        },
        {
          archetype: 'pragmatic',
          text: {
            'pt-BR': 'Levantar-se do banco',
            en: 'Stand up from the pew',
          },
          nextNodeId: 'pew_stand',
        },
      ],
    },
    pew_prayed: {
      id: 'pew_prayed',
      speakerId: 'livia',
      speakerNameOverride: { 'pt-BR': 'Igreja Evangélica', en: 'Evangelical Church' },
      expression: 'happy',
      text: {
        'pt-BR':
          'Uma paz profunda acalma sua mente e restaura suas forças. As sombras da noite parecem muito mais distantes agora.',
        en: 'A deep peace calms your mind and restores your strength. The shadows of the night feel far more distant now.',
      },
      nextNodeId: null,
    },
    pew_stand: {
      id: 'pew_stand',
      speakerId: 'livia',
      speakerNameOverride: { 'pt-BR': 'Igreja Evangélica', en: 'Evangelical Church' },
      expression: 'neutral',
      text: {
        'pt-BR': 'Que a paz acompanhe seus passos em Cinzaverde.',
        en: 'May peace walk beside your steps across Cinzaverde.',
      },
      nextNodeId: null,
    },
  };
}

// =========================================================================
// BROTHER VALDIR — SQUARE PAMPHLETEER, PHONE TANTRUM & 4-HEART CONFESSION
// =========================================================================

export const VALDIR_SQUARE_BARK_LINES: readonly Record<Language, string>[] = [
  { 'pt-BR': 'O horizonte é reto! Acordem!', en: 'The horizon is flat! Wake up!' },
  { 'pt-BR': 'Salvação hoje! Pegue seu panfleto!', en: 'Salvation today! Take your flyer!' },
  { 'pt-BR': 'Não confiem nas vacinas do Dr. Zenon!', en: "Don't trust Dr. Zenon's shots!" },
  { 'pt-BR': 'A Bruma é controle mental!', en: 'The Mist is mind control!' },
];

export const VALDIR_PAMPHLET_TEXTS: readonly Record<Language, string>[] = [
  {
    'pt-BR':
      '📄 [PANFLETO DO VALDIR #1] "PROVA DEFINITIVA: Se a Terra fosse redonda, a água do Rio de Cinzaverde cairia pelo ralo da Cachoeira! ACORDEM! Culto às 18h na Igreja Evangélica!"',
    en: '📄 [VALDIR FLYER #1] "DEFINITIVE PROOF: If Earth were round, Cinzaverde River would spill right off the Waterfall! WAKE UP! Evening service at 6 PM at the Evangelical Church!"',
  },
  {
    'pt-BR':
      '📄 [PANFLETO DO VALDIR #2] "A BRUMA É CONTROLE MENTAL! Por que ninguém lembra onde o Prefeito guarda a chave da Torre? Use chapéu de alumínio e venha orar!"',
    en: '📄 [VALDIR FLYER #2] "THE MIST IS MIND CONTROL! Why does nobody remember where the Mayor hides the Clock Tower key? Wear tin foil and come pray!"',
  },
  {
    'pt-BR':
      '📄 [PANFLETO DO VALDIR #3] "ALERTA DA CLÍNICA! Dr. Zenon Arquimedes chama de \'vacina\', mas eu vi ele misturando chá de nabo com luz verde! Salvação hoje, pergunte ao Irmão Valdir!"',
    en: '📄 [VALDIR FLYER #3] "CLINIC ALERT! Dr. Zenon Arquimedes calls it a \'vaccine\', yet I saw him mixing turnip tea with green light! Salvation today—ask Brother Valdir!"',
  },
  {
    'pt-BR':
      '📄 [PANFLETO DO VALDIR #4] "OS PÁSSAROS DA PRAÇA SÃO ROBÔS DO GOVERNO! Já reparou que o papagaio da fazenda sabe onde tem tesouro? É antena 5G escondida nas penas!"',
    en: '📄 [VALDIR FLYER #4] "SQUARE BIRDS ARE GOVERNMENT DRONES! Ever notice how the farm parrot spots hidden treasure? That is a 5G antenna under the feathers!"',
  },
];

export function buildValdirSquarePamphletDialogue(counter: number): Record<string, DialogueNode> {
  const pitches: Array<Record<Language, string>> = [
    {
      'pt-BR':
        'Ei, {name}! Pare um segundo! Olha para o horizonte do mar — é RETO feito régua! Tome este panfleto sobre a Terra Plana e a salvação antes que a Bruma apague sua memória!',
      en: 'Hey, {name}! Hold on a second! Look at the ocean horizon—FLAT as a ruler! Take this flyer on Flat Earth and salvation before the Mist wipes your memory!',
    },
    {
      'pt-BR':
        'Salvação hoje, {name}! Imprimi este folheto urgente denunciando as "vacinas" do Dr. Zenon Arquimedes e os sinais secretos da Bruma. Leve um e abra os olhos!',
      en: 'Salvation today, {name}! I printed this urgent flyer exposing Dr. Zenon Arquimedes’s "vaccines" and the secret signals inside the Mist. Take one and open your eyes!',
    },
    {
      'pt-BR':
        'A Bruma é controle mental, {name}! Todo mundo finge que não vê, mas eu estudei três horas no meu celular ontem à noite! Pegue seu panfleto amarelo agora mesmo!',
      en: 'The Mist is mind control, {name}! Everyone pretends not to see it, yet I researched it for three whole hours on my phone last night! Take your yellow flyer right now!',
    },
  ];
  const pitch = pitches[counter % pitches.length];

  return {
    offer: {
      id: 'offer',
      speakerId: 'valdir',
      expression: 'neutral',
      text: pitch,
      choices: [
        {
          archetype: 'empathetic',
          text: {
            'pt-BR': 'Aceitar o panfleto',
            en: 'Accept the pamphlet',
          },
          customActionId: 'valdir_accept_pamphlet',
          nextNodeId: 'accepted',
        },
        {
          archetype: 'pragmatic',
          text: {
            'pt-BR': 'Recusar o panfleto',
            en: 'Refuse the pamphlet',
          },
          customActionId: 'valdir_refuse_pamphlet',
          nextNodeId: 'refused',
        },
      ],
    },
    accepted: {
      id: 'accepted',
      speakerId: 'valdir',
      expression: 'happy',
      text: {
        'pt-BR':
          'Finalmente alguém que enxerga a verdade!! Guarde esse panfleto com carinho, {name}! Se quiser conversar mais depois, estarei na Igreja Evangélica!',
        en: 'Finally someone who sees the truth!! Keep that flyer safe, {name}! If you want to talk more later, I will be over at the Evangelical Church!',
      },
      nextNodeId: null,
    },
    refused: {
      id: 'refused',
      speakerId: 'valdir',
      expression: 'angry',
      text: {
        'pt-BR':
          'CEGO! VOCÊ TAMBÉM ESTÁ MANCOMUNADO COM O GLOBO!! NINGUÉM ESCUTA NESTA CIDADE!!',
        en: 'BLIND!! YOU ARE IN LEAGUE WITH BIG GLOBE TOO!! NOBODY LISTENS IN THIS TOWN!!',
      },
      nextNodeId: null,
    },
  };
}

export function buildValdirChurchDialogue(
  counter: number,
  afterTantrumToday: boolean
): Record<string, DialogueNode> {
  if (afterTantrumToday) {
    return {
      bark: {
        id: 'bark',
        speakerId: 'valdir',
        expression: 'worried',
        text: {
          'pt-BR':
            'Uff... desculpa pelo espetáculo lá na praça, {name}. Quebrei outro celular no chão... Vim orar aqui na Igreja Evangélica para esfriar a cabeça.',
          en: 'Phew... sorry about that scene back on the square, {name}. I smashed another phone on the ground... Came here to the Evangelical Church to pray and cool my head.',
        },
        nextNodeId: null,
      },
    };
  }
  const lines: Array<Record<Language, string>> = [
    {
      'pt-BR':
        'Bom dia, {name}! Estou dobrando meus maços de panfletos amarelos aqui na igreja. Às 13h vou para a Praça Central despertar o povo!',
      en: 'Good day, {name}! I am folding my stacks of yellow flyers here at church. At 1:00 PM I head to Central Square to wake folks up!',
    },
    {
      'pt-BR':
        'Aqui dentro da Igreja Evangélica o sinal da Bruma não pega, {name}! É o único lugar onde consigo orar em paz e planejar os folhetos da semana.',
      en: 'Inside the Evangelical Church the Mist signal cannot reach us, {name}! It is the only place I can pray in peace and prepare the week’s flyers.',
    },
    {
      'pt-BR':
        'Terminei a panfletagem por hoje, {name}. Sente-se num banco e faça uma oração comigo — um bom Chá da Bruma ou pão quentinho também fariam maravilhas agora...',
      en: 'Done handing out flyers for today, {name}. Sit on a pew and say a prayer with me—a warm cup of Mist Tea or fresh bread would work wonders right now too...',
    },
  ];
  return {
    bark: {
      id: 'bark',
      speakerId: 'valdir',
      expression: 'neutral',
      text: lines[counter % lines.length],
      nextNodeId: null,
    },
  };
}

export function buildValdirFourHeartSecretDialogue(): Record<string, DialogueNode> {
  return {
    secret_1: {
      id: 'secret_1',
      speakerId: 'valdir',
      expression: 'worried',
      text: {
        'pt-BR':
          '{name}... posso baixar a guarda por um minuto? Você é uma das poucas pessoas em Cinzaverde que realmente me escutou sem rir pelas costas.',
        en: '{name}... can I drop my guard for a minute? You are one of the very few people in Cinzaverde who truly listened without laughing behind my back.',
      },
      nextNodeId: 'secret_2',
    },
    secret_2: {
      id: 'secret_2',
      speakerId: 'valdir',
      expression: 'worried',
      text: {
        'pt-BR':
          'A verdade é que antes de vir para cá eu perdi meu emprego na cidade grande... fiquei meses trancado sozinho num quarto minúsculo, assistindo vídeos malucos no celular só para sentir que ainda tinha algum propósito.',
        en: 'The truth is, before moving here I lost my job in the big city... spent months locked alone in a tiny room watching wild videos on my phone just to feel like I still had a purpose.',
      },
      nextNodeId: 'secret_3',
    },
    secret_3: {
      id: 'secret_3',
      speakerId: 'valdir',
      expression: 'happy',
      text: {
        'pt-BR':
          'Haha... que vergonha confessar, mas já quebrei 14 celulares nessas minhas crises! Obrigado pela paciência e pela amizade, {name}. Quero que fique com algo que encontrei dobrado dentro de um panfleto antigo da praça...',
        en: 'Haha... embarrassing to admit, but I have already smashed 14 cell phones during those outbursts! Thank you for your patience and friendship, {name}. I want you to have something I found folded inside an old square pamphlet...',
      },
      choices: [
        {
          archetype: 'empathetic',
          text: {
            'pt-BR': 'Receber a Carta Mística do Valdir',
            en: "Receive Valdir's Mystic Card",
          },
          customActionId: 'valdir_grant_mystic_card',
          nextNodeId: 'secret_4',
        },
      ],
    },
    secret_4: {
      id: 'secret_4',
      speakerId: 'valdir',
      expression: 'happy',
      text: {
        'pt-BR':
          'Essa Carta Mística brilha demais para mim — com certeza pertence à sua coleção! Prometo tentar não quebrar o 15º celular hoje... haha!',
        en: 'That Mystic Card shines way too bright for me—it surely belongs in your collection! I promise to try not to break phone number 15 today... haha!',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Bloco 4 — Rich bilingual daily & romance dialogues for all 19 new residential family members.
 */
export function buildFamilyResidentDialogue(
  npcId: NpcId,
  counter: number,
  hearts: number,
  isInArcade = false,
  isInChurch = false
): Record<string, DialogueNode> {
  const catalog: Partial<Record<NpcId, Array<{ expression: PortraitExpression; text: Record<Language, string> }>>> = {
    otavio_alencar: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Ora, {name}! Ver você cuidando de Raiz-Funda me faz lembrar dos tempos de ouro com seu avô Alistair Vane. Se precisar de conselhos de carpintaria, é só passar na Casa Alencar!',
          en: 'Well hello, {name}! Seeing you tend Deep-Root Farm brings back golden memories of your grandfather Alistair Vane. Stop by the Alencar house anytime for woodworking tales!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR': 'Dona Cecília está preparando compota de morango lá em casa, e nossa filha Marina saiu de novo com aquela câmera fotográfica atrás das flores da Bruma!',
          en: 'Cecília is simmering strawberry jam at home, and our daughter Marina wandered off with her camera again chasing rare Mist blossoms!',
        },
      },
    ],
    cecilia_alencar: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Bom dia, {name}! O cheiro de compota de morango já tomou conta do Bairro Residencial Norte. Quando fizermos amizade de verdade, venha tomar chá lá em casa!',
          en: 'Good day, {name}! The scent of strawberry jam fills our North Residential street. Once we get to know each other better, come inside for tea!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Aos domingos eu, Otávio e Marina nunca perdemos a Missa na Capela Católica. A fé e um bom bordado mantêm a paz no lar.',
          en: 'On Sundays Otávio, Marina, and I never miss Mass at the Catholic Chapel. Faith and fine embroidery keep a peaceful home.',
        },
      },
    ],
    marina_alencar: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Shh, {name}, olha a luz esmeralda batendo nas pétalas! Estou catalogando a flora da Bruma no meu diário fotográfico — sua fazenda tem o solo mais fascinante do vale!',
          en: 'Shh, {name}, look at the emerald light hitting those petals! I am documenting Mist flora in my photo diary—your farm has the most fascinating soil in the entire valley!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            hearts >= 4
              ? 'Deixei a porta do meu estúdio lá na Casa Alencar aberta para você, {name}! Quero que veja as fotos que revelei da sua fazenda ao pôr do sol...'
              : 'Se quiser ver meu Diário Fotográfico da Flora da Bruma um dia, {name}, vamos conversar bastante — só deixo amigos muito próximos entrarem no meu estúdio!',
          en:
            hearts >= 4
              ? 'I left my studio bedroom unlocked for you at the Alencar house, {name}! I want you to see the sunset photos I developed of your farm...'
              : 'If you want to see my Mist Flora Photo Diary someday, {name}, keep visiting—I only let my closest friends into my studio!',
        },
      },
    ],
    pastor_jonas: [
      {
        expression: 'happy',
        text: {
          'pt-BR': isInChurch
            ? 'Seja muito bem-vindo(a) à Igreja Evangélica de Cinzaverde, {name}! Aqui há espaço para oração, paz e acolhimento — sem medo nem teorias malucas!'
            : 'A paz esteja com você, {name}! Sou o Pastor Jonas Nogueira. Sei que o Irmão Valdir às vezes exagera nos panfletos, mas ele tem bom coração — e nossa igreja está sempre de portas abertas.',
          en: isInChurch
            ? 'Welcome warmly to Cinzaverde Evangelical Church, {name}! Here there is room for prayer, peace, and fellowship—without fear or wild conspiracies!'
            : 'Peace be with you, {name}! I am Pastor Jonas Nogueira. I know Brother Valdir gets carried away with his flyers, yet he means well—and our church doors are always open.',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Minha esposa Ester adora ensinar as crianças do vale, e nosso filho Gabriel enche a Alameda das Lanternas de música acústica todo fim de tarde.',
          en: 'My wife Ester loves teaching the valley’s children, and our son Gabriel fills Lantern Lane with acoustic guitar every late afternoon.',
        },
      },
    ],
    ester_nogueira: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Olá, {name}! Que bom ver alguém jovem cuidando da terra com tanto carinho. O João Pedro, a Bia e o Matheus Henrique sempre falam da sua fazenda na sala de aula!',
          en: 'Hello, {name}! How lovely seeing someone care for the land so thoughtfully. João Pedro, Bia, and Matheus Henrique talk about your farm in class all the time!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR': 'Quando ganhar confiança com a nossa família na Alameda das Lanternas, venha tomar um café conosco na Casa Nogueira!',
          en: 'Once you get to know our family along Lantern Lane, do stop inside the Nogueira house for coffee!',
        },
      },
    ],
    gabriel_nogueira: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'E aí, {name}! Acabei de ajustar as cravelhas de um violão de cedro. A acústica de Cinzaverde ao entardecer é mágica — perfeita para compor!',
          en: 'Hey there, {name}! Just finished tuning a cedar acoustic guitar. Cinzaverde’s acoustics at dusk are pure magic—perfect for songwriting!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            hearts >= 4
              ? 'Ei, {name}... compus uma melodia pensando na luz da sua fazenda. Meu quarto de música na Casa Nogueira está destrancado para você ouvir quando quiser!'
              : 'Guardo meu caderno de composições lá no quarto da Casa Nogueira. Quando a gente ficar ainda mais próximo, prometo tocar minha música favorita para você!',
          en:
            hearts >= 4
              ? 'Hey, {name}... I wrote a song inspired by your farmhouse lanterns. My music room in the Nogueira house is unlocked for you whenever you want to visit!'
              : 'I keep my songwriting notebook inside my room at the Nogueira house. Once we grow closer, I promise to play my favorite piece for you!',
        },
      },
    ],
    vitor_vasconcelos: [
      {
        expression: 'neutral',
        text: {
          'pt-BR': 'Bom dia, {name}. Mantenha seus impostos e registros em ordem na Prefeitura — disciplina financeira evita surpresas desagradáveis.',
          en: 'Good day, {name}. Keep your taxes and Town Hall records spotless—financial discipline prevents unpleasant surprises.',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR': 'Minha esposa Mônica vive atrás de porcelanas antigas e Isabela escreve até de madrugada... Eu prefiro o silêncio dos números e das horas tardias.',
          en: 'My wife Mônica hunts antique porcelain while Isabela writes past midnight... I prefer the quiet order of numbers and late hours.',
        },
      },
    ],
    monica_vasconcelos: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Que prazer revê-lo(a), {name}! Você encontrou alguma relíquia antiga na fazenda ou nas minas? Adoro ajudar o Museu de Cinzaverde a crescer!',
          en: 'What a pleasure seeing you, {name}! Have you unearthed any vintage relics on the farm or in the mines? I love helping Cinzaverde Museum grow!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR': 'O Vitor anda meio tenso com os livros fiscais ultimamente... ainda bem que o João Pedro enche o Largo do Relógio de risadas toda tarde!',
          en: 'Vitor has been rather tense over municipal ledgers lately... thankfully João Pedro fills Clock Square with laughter every afternoon!',
        },
      },
    ],
    isabela_vasconcelos: [
      {
        expression: 'neutral',
        text: {
          'pt-BR': 'Ah, {name}... Você surgiu através da bruma exatamente como no capítulo três do meu novo romance gótico! O Largo do Relógio é cheio de segredos.',
          en: 'Ah, {name}... You emerged through the mist just like chapter three of my new gothic novel! Clock Square is brimming with secrets.',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            hearts >= 4
              ? 'Abri o meu quarto literário na Casa Vasconcelos para você, {name}... mas não ria se reconhecer quem inspirou o protagonista dos meus manuscritos secretos!'
              : 'Nunca deixo ninguém ler meus manuscritos secretos antes da hora... mas quem sabe quando nossa amizade chegar a 4 corações, {name}?',
          en:
            hearts >= 4
              ? 'I unlocked my writing room at the Vasconcelos house for you, {name}... just promise not to laugh if you recognize who inspired my secret hero!'
              : 'I never let anyone peek at my secret manuscripts early... though perhaps once we reach 4 hearts, {name}?',
        },
      },
    ],
    pedrinho_vasconcelos: [
      {
        expression: 'happy',
        text: {
          'pt-BR': isInArcade
            ? 'E aí, {name}!! Chegou pra tentar tirar o meu trono no Pixel & Vapor?! O Samuel acha que manda aqui, mas eu fiz 250 pontos na Chuva de Meteoros e quase levei a Carta da máquina!'
            : 'Oi, {name}!! O Samuel ficou se achando ontem porque ganhou de mim no Quebra-Blocos, mas hoje à tarde eu vou dar o troco no Fliperama! Aparece lá pra ver quem é o rei!',
          en: isInArcade
            ? 'Hey, {name}!! Here to try taking my Pixel & Steam throne?! Samuel thinks he runs this place, yet I hit 250 in Meteor Shower and nearly snagged the cabinet’s Card!'
            : 'Hi, {name}!! Samuel was bragging all yesterday after beating me at Breakout, so this afternoon I’m getting my rematch at the Arcade! Swing by to see who’s king!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Segredo só pra você, {name}: cada máquina do Fliperama dá uma Carta Secreta! Faz 250 na Chuva de Meteoros, 150 na Cobra da Bruma, 300 no Quebra-Blocos Arcano e 160 na Pesca Relâmpago!',
          en: 'Just between us, {name}: every Arcade machine awards a Secret Card! Score 250 in Meteor Shower, 150 in Mist Serpent, 300 in Arcane Breakout, and 160 in Lightning Fishing!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'E não esquece das outras máquinas, {name}: 240 pontos na Corrida de Carroças, 100 na Memória das Runas e 3 pelúcias diferentes na Garra de Esferas! Duvido você conseguir antes do Samuel!',
          en: 'And don’t forget the other machines, {name}: 240 points in Wagon Rush, 100 in Rune Memory, and 3 unique plushies from the Claw Machine! Bet you can’t beat Samuel to them!',
        },
      },
    ],
    tereza_ferraz: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Salve, {name}! Se for minerar na Pedreira Norte, observe o brilho do mármore antes de golpear com a picareta — a rocha sempre avisa onde ceder.',
          en: 'Hello, {name}! When mining at North Quarry, study the marble grain before swinging your pickaxe—stone always tells you where it yields.',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Meu filho Cauã conhece cada trilha deste vale, e a pequena Bia vive trazendo flores silvestres para nossa casa na Estrada da Pedreira.',
          en: 'My son Cauã knows every trail in this valley, and little Bia brings wildflowers home along Quarry Road every afternoon.',
        },
      },
    ],
    caua_ferraz: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'E aí, {name}! Vi pegadas de cervo perto da Cachoeira hoje cedo. Cuidar da fazenda respeitando os animais silvestres faz toda a diferença no vale!',
          en: 'Hey, {name}! Spotted deer tracks near the Waterfall early today. Farming with respect for wild animals makes all the difference in this valley!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            hearts >= 4
              ? 'Deixei meus mapas raros das trilhas abertos lá no meu quarto da Casa Ferraz para você, {name}! Qualquer dia quero te guiar até o mirante da Cachoeira.'
              : 'Desenho mapas de trilhas escondidas no meu quarto lá na Estrada da Pedreira. Quando a gente tiver mais afinidade, te mostro cada atalho!',
          en:
            hearts >= 4
              ? 'I left my rare trail maps open for you in my bedroom at the Ferraz house, {name}! Someday I want to guide you to the Waterfall overlook.'
              : 'I sketch hidden valley maps in my bedroom on Quarry Road. Once we know each other better, I will show you every shortcut!',
        },
      },
    ],
    bia_ferraz: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Oi, {name}!! Você tem galinhas e vaquinhas na sua fazenda?! Eu adoro fazer carinho nos bichinhos e colher flores!',
          en: 'Hi, {name}!! Do you have chickens and cows on your farm?! I love petting animals and picking wildflowers!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'O cãozinho caramelo abanou o rabo para mim hoje! Eu e o Cauã demos um petisco para ele!',
          en: 'The caramel puppy wagged its tail at me today! Cauã and I gave him a treat!',
        },
      },
    ],
    raimundo_moreira: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Bons ventos, {name}! A maré hoje está ótima para pescar no cais. Eu e minha esposa Lúcia moramos logo ali na Vila do Cais — passe lá quando quiser ouvir histórias do mar!',
          en: 'Fair winds, {name}! Today’s tide is prime for pier fishing. My wife Lúcia and I live right here in Pier Village—stop by anytime for sea stories!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Aos domingos nossa família toda sobe até a Igreja Evangélica. Agradecer pela pesca e pela família mantém o coração leve!',
          en: 'Every Sunday our whole family heads up to the Evangelical Church. Giving thanks for the catch and for family keeps the heart steady!',
        },
      },
    ],
    lucia_moreira: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Olá, querido(a) {name}! Acabei de tirar um lote de vasos de cerâmica do forno e remendar as redes do Seu Raimundo. A brisa da praia inspira qualquer artista!',
          en: 'Hello, dear {name}! Just pulled fresh ceramic vases from the kiln and mended Raimundo’s fishing nets. The sea breeze inspires every artist!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Nossa filha Tainá passa horas estudando os peixes luminosos da Ilha da Bruma — tem um orgulho imenso de proteger essas águas!',
          en: 'Our daughter Tainá spends hours studying the glowing fish near Mist Island—she takes such pride in protecting these waters!',
        },
      },
    ],
    taina_moreira: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Oi, {name}! Estava coletando amostras da foz do rio — os cardumes perto da Ilha da Bruma brilham quando a água está limpa! A agricultura sustentável ajuda muito o mar.',
          en: 'Hi, {name}! Just gathering water samples at the river mouth—the schools near Mist Island glow brightest when the water stays clean! Sustainable farming helps the sea so much.',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            hearts >= 4
              ? 'Destranquei meu quarto-laboratório lá na Casa Moreira para você, {name}! Vai lá ver minhas anotações da Ilha da Bruma — e quem sabe a gente não vê o pôr do sol no cais?'
              : 'Montei um pequeno laboratório marinho no meu quarto lá na Vila do Cais. Quando ficarmos bem amigos, te convido para conferir minhas descobertas!',
          en:
            hearts >= 4
              ? 'I unlocked my marine lab bedroom at the Moreira house for you, {name}! Go check out my Mist Island notes—and maybe watch sunset on the pier with me?'
              : 'I set up a little marine lab in my bedroom at Pier Village. Once we are close friends, I will invite you in to see my discoveries!',
        },
      },
    ],
    rildo_fernandes: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Fala, {name}! Acabei de encerrar mais uma aula de informática EAD para minha turma da Capital. Morar aqui em Cinzaverde com a Josélia e nossos filhos foi a melhor escolha da minha vida!',
          en: 'Hey, {name}! Just wrapped up another online IT class for my students in the Capital. Living here in Cinzaverde with Josélia and our boys was the best choice of my life!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'No fim da tarde sempre dou uma volta pela Praça esperando a Josélia sair da Clínica — o Samuel fica no Fliperama e o Matheus Henrique quer examinar todo mundo de estetoscópio!',
          en: 'Late afternoons I stroll around the Square waiting for Josélia to finish at the Clinic—Samuel camps out at the Arcade while Matheus Henrique wants to check everyone’s heartbeat!',
        },
      },
    ],
    samuel_fernandes: [
      {
        expression: 'happy',
        text: {
          'pt-BR': isInArcade
            ? 'E aí, {name}!! O João Pedro ficou se gabando de novo? Relaxa — eu ainda seguro os melhores placares do Pixel & Vapor! Bora ver se você consegue destravar as cartas das 7 máquinas!'
            : 'Fala, {name}! Assim que termino as tarefas que meu pai Rildo passa, corro direto pro Fliperama Pixel & Vapor! Eu e o João Pedro estamos numa disputa absurda de recordes!',
          en: isInArcade
            ? 'Yo, {name}!! Was João Pedro bragging again? Relax—I still hold the best boards at Pixel & Steam! Let’s see if you can unlock the cards on all 7 cabinets!'
            : 'Hey, {name}! As soon as I finish the study tasks my dad Rildo sets, I sprint straight to Pixel & Steam Arcade! João Pedro and I are locked in an epic high-score battle!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Vou te passar a cola oficial de veterano, {name}: Chuva de Meteoros pede 250 pts, Cobra da Bruma 150 pts, Quebra-Blocos Arcano 300 pts e Pesca Relâmpago 160 pts pra liberar cada Carta Secreta!',
          en: 'Here’s the official veteran cheat-sheet, {name}: Meteor Shower needs 250 pts, Mist Serpent 150 pts, Arcane Breakout 300 pts, and Lightning Fishing 160 pts to unlock each Secret Card!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Quer completar a coleção do Fliperama, {name}? Bate 240 pts na Corrida de Carroças, 100 pts na Memória das Runas e puxa 3 pelúcias diferentes na Garra! Se conseguir tudo, até eu e o João Pedro batemos palmas!',
          en: 'Want the full Arcade set, {name}? Hit 240 pts in Wagon Rush, 100 pts in Rune Memory, and pull 3 different plushies from the Claw! Pull that off and even João Pedro and I will applaud!',
        },
      },
    ],
    matheus_henrique: [
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Oi, {name}!! Quando eu crescer vou ser médico igual a minha mamãe Josélia e o tio Dr. Zenon Arquimedes! Deixa eu ouvir seu coração com meu estetoscópio... tum-tum, tá fortão!',
          en: 'Hi, {name}!! When I grow up I’m going to be a doctor just like my mom Josélia and Uncle Dr. Zenon Arquimedes! Let me check your heartbeat with my stethoscope... thump-thump, super strong!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Sabia que meu papai Rildo me ensinou 100 países no computador, {name}?! Agora eu tenho TRÊS jogos pra brincar com você: Quiz de Bandeiras, Quiz de Continentes e Pedra, Papel e Tesoura!',
          en: 'Did you know my dad Rildo taught me 100 countries on the computer, {name}?! Now I have THREE games to play with you: Flag Quiz, Continents Quiz, and Rock, Paper, Scissors!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR': 'Se você fizer 10 vitórias em qualquer um dos meus 3 jogos, eu te dou uma Carta Secreta especial — e se você já tiver a carta, ganha um Pirulito Colorido! Mas pode parar quando quiser, tá bom?',
          en: 'If you win 10 rounds in any of my 3 games, I’ll give you a special Secret Card—and if you already own it, you get a Colorful Lollipop! And you can stop anytime you want, okay?',
        },
      },
    ],
  };

  const list = catalog[npcId];
  const picked = list
    ? list[counter % list.length]
    : {
        expression: 'happy' as PortraitExpression,
        text: {
          'pt-BR': 'Olá, {name}! Que dia bonito em Cinzaverde!',
          en: 'Hello, {name}! What a lovely day in Cinzaverde!',
        },
      };

  return {
    bark: {
      id: 'bark',
      speakerId: npcId,
      expression: picked.expression,
      text: picked.text,
      nextNodeId: null,
    },
  };
}

/**
 * Narrative inspection dialogue for exclusive diaries/objects inside unlocked 4-heart family bedrooms.
 */
export function buildFamilyBedroomDiaryDialogue(
  ownerNpcId: NpcId,
  objectName: Record<Language, string>,
  diaryExcerpt: Record<Language, string>
): Record<string, DialogueNode> {
  return {
    inspect: {
      id: 'inspect',
      speakerId: ownerNpcId,
      expression: 'happy',
      text: {
        'pt-BR': `✦ [${objectName['pt-BR']}] ${diaryExcerpt['pt-BR']}`,
        en: `✦ [${objectName.en}] ${diaryExcerpt.en}`,
      },
      nextNodeId: null,
    },
  };
}

// =========================================================================
// PHASE B — MARIA HELENA PROXIMITY COMMENTS & REACTIVE DIALOGUE LAYERS
// (Rain Weather · 4 Seasons · Hidden Karma Aura · Church Exclusivity)
// =========================================================================

export const MARIA_HELENA_PROXIMITY_COMMENTS: readonly Record<Language, string>[] = [
  {
    'pt-BR': '(Cof, cof!) Nossa, o ar aqui perto da Dona Maria Helena está... bem encorpado hoje!',
    en: '(Cough, cough!) Whoa, the air near Devout Maria Helena is... remarkably thick today!',
  },
  {
    'pt-BR': 'Dona Maria Helena chegou — senti o aroma de naftalina com incenso antes mesmo de vê-la!',
    en: 'Devout Maria Helena arrived—I smelled mothballs and incense before I even saw her!',
  },
  {
    'pt-BR': 'Alguém poderia presentear Dona Maria Helena com um ramo de lavanda... por caridade!',
    en: 'Somebody really ought to gift Devout Maria Helena a sprig of lavender... out of charity!',
  },
  {
    'pt-BR': 'Respirando pela boca discretamente... mas que coração enorme tem a Dona Maria Helena!',
    en: 'Quietly breathing through my mouth... though Devout Maria Helena truly has a heart of gold!',
  },
];

export interface DialogueReactiveContext {
  weather: WeatherId;
  season: SeasonId;
  morality: number; // -100 (Max Goodness) .. +100 (Max Evil)
  isIndoors: boolean;
  timeOfDay?: 'morning' | 'afternoon' | 'evening';
  hearts?: number;
  museumDonatedCount?: number;
  builtCount?: number;
  activeConstructionName?: Record<Language, string> | null;
  mineBestFloor?: number;
}

/**
 * Expanded contextual daily dialogue pools (12–20 unique bilingual lines per NPC
 * combining core personality, time-of-day, hearts, weather, season, and valley milestones).
 * Strict canon preservation:
 * - Dr. Zenon Arquimedes ('henrique') & Nurse Josélia Fernandes ('joselia'): professional clinic colleagues only.
 * - Josélia is happily married to Rildo Fernandes (mother of Samuel & Matheus Henrique).
 * - João Pedro Vasconcelos ('pedrinho_vasconcelos'): 8yo arcade fan, son of Vitor & Mônica.
 */
const EXPANDED_NPC_DAILY_POOLS: Partial<
  Record<NpcId, Array<{ expression: PortraitExpression; text: Record<Language, string> }>>
> = {
  henrique: [
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Bom ver você com saúde, {name}. Eu, Dr. Zenon Arquimedes, acabei de revisar os frascos de tônico com a Enfermeira Josélia — qualquer cansaço nas minas, passe na Clínica.',
        en: 'Good to see you well, {name}. I, Dr. Zenon Arquimedes, just checked our tonic vials with Nurse Josélia—if the mines wear you down, stop by the Clinic.',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Analisei uma amostra de pólen da Bruma no microscópio hoje cedo, {name}. Quando o solo da fazenda é bem cuidado, a névoa fica muito menos nociva aos pulmões!',
        en: 'I examined a Mist pollen slide under the microscope this morning, {name}. When farmland is well tended, the fog becomes far gentler on the lungs!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'O pequeno Matheus Henrique veio visitar a mãe na Clínica de novo usando um estetoscópio de madeira. Esse menino tem vocação de ouro para a medicina!',
        en: 'Little Matheus Henrique visited his mother at the Clinic again wearing a wooden stethoscope. That boy has a golden calling for medicine!',
      },
    },
    {
      expression: 'worried',
      text: {
        'pt-BR': 'Lembrete clínico, {name}: nunca trabalhe até desmaiar de exaustão. Um prato quente da Padaria ou um descanso cedo evita gastos com emergência.',
        en: 'Clinical reminder, {name}: never work yourself to collapse. A warm meal from the Bakery or an early night beats an emergency bill.',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Troquei algumas notas científicas com o Prof. Heitor no Museu sobre a flora medicinal pré-bruma. Cinzaverde ainda esconde receitas naturais fascinantes!',
        en: 'I traded scientific notes with Prof. Heitor at the Museum on pre-Mist medicinal flora. Cinzaverde still hides fascinating natural remedies!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'A Enfermeira Josélia organiza a triagem com tanta precisão que consigo dedicar as tardes aos estudos laboratoriais. Uma colega de trabalho insubstituível!',
        en: 'Nurse Josélia runs triage with such precision that I can devote afternoons to lab research. Truly an irreplaceable clinic colleague!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Sabia que um Chá da Bruma morno regula os batimentos depois de um dia inteiro cavando na Pedreira, {name}? Recomendo de receita médica!',
        en: 'Did you know warm Mist Tea steadies your pulse after a full day mining in the Quarry, {name}? Doctor’s orders!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Quando vim estudar medicina na Capital, achei que nunca voltaria a uma cidade pequena. Hoje não trocaria o silêncio de Cinzaverde por hospital nenhum.',
        en: 'When I studied medicine in the Capital, I thought I would never return to a small town. Today I would not trade Cinzaverde’s quiet for any hospital.',
      },
    },
  ],
  joselia: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Oi, {name}! Tudo certinho na fazenda? Aqui na Clínica eu e o Dr. Zenon Arquimedes deixamos os curativos e tônicos sempre em dia para cuidar da cidade.',
        en: 'Hi, {name}! Everything going smoothly on the farm? Here at the Clinic, Dr. Zenon Arquimedes and I keep bandages and tonics ready for everyone in town.',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'O Rildo preparou um jantar maravilhoso ontem à noite enquanto eu fechava o plantão! Nada como chegar em casa e ouvir as risadas do Samuel e do Matheus Henrique.',
        en: 'Rildo cooked a wonderful dinner last night while I wrapped up my shift! Nothing beats coming home to Samuel and Matheus Henrique laughing.',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Se o Samuel aparecer no Fliperama depois do horário, pode puxar a orelha dele por mim, {name}! Haha — brincadeira, ele tem tirado notas ótimas nas aulas do pai!',
        en: 'If you spot Samuel at the Arcade past curfew, give him a friendly nudge for me, {name}! Haha—just kidding, he has been acing all his dad’s lessons!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'O Matheus Henrique passou a manhã inteira colocando curativos de estrela nos bichinhos de pelúcia dele. Disse que vai abrir uma clínica junto comigo quando crescer!',
        en: 'Matheus Henrique spent the whole morning putting star bandages on his plushies. He says he is opening a clinic alongside me when he grows up!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Não esqueça de proteger as mãos quando usar a picareta ou cortar madeira, {name}. Se aparecer qualquer arranhão, venha logo aqui na Clínica!',
        en: 'Remember to protect your hands when swinging a pickaxe or chopping timber, {name}. If you get even a scratch, stop straight by the Clinic!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Domingo nossa família inteira vai junta à Igreja Evangélica ouvir o Pastor Jonas — depois fazemos um bolo de frutas para o almoço na Casa Fernandes!',
        en: 'On Sundays our whole family goes together to the Evangelical Church to hear Pastor Jonas—then we bake fruit pie for lunch back at the Fernandes house!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'O Dr. Zenon Arquimedes às vezes esquece até de almoçar quando está olhando o microscópio! Ainda bem que sempre deixo um pãozinho da Dona Clara na mesa dele.',
        en: 'Dr. Zenon Arquimedes sometimes forgets to eat lunch when absorbed in his microscope! Good thing I always leave a warm Dona Clara roll on his desk.',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'O cheirinho de lavanda cinza na sala de espera acalma qualquer paciente nervoso, {name}. Você sempre traz um astral leve quando passa por aqui!',
        en: 'The scent of gray lavender in the waiting room calms every nervous patient, {name}. You always bring such bright energy when you stop by!',
      },
    },
  ],
  pedrinho_vasconcelos: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'E aí, {name}!! Você já bateu o recorde da Chuva de Meteoros no Fliperama? O Samuel disse que eu quase passei a pontuação dele ontem!',
        en: 'Hey {name}!! Have you beaten the Meteor Shower high score at the Arcade yet? Samuel said I almost beat his record yesterday!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Eu juntei minhas moedas para tentar pegar a pelúcia do Dragão na Máquina de Garra! Se eu conseguir, vou colocar bem em cima do meu travesseiro!',
        en: 'I saved my coins to grab the Dragon plushie from the Claw Machine! If I win it, I am putting it right on top of my pillow!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Meu pai Vitor fica o dia todo fazendo contas na Prefeitura, mas à noite ele me ajuda a montar foguetes de papel no Largo do Relógio!',
        en: 'My dad Vitor crunches numbers at Town Hall all day, yet at night he helps me fold paper rockets out on Clock Square!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Minha irmã Isabela vive escrevendo livros misteriosos no quarto dela, mas eu falei que ela devia escrever uma aventura sobre naves espaciais e dinossauros!',
        en: 'My sister Isabela is always writing mysterious novels in her room, though I told her she ought to write an adventure with spaceships and dinosaurs!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'A mamãe Mônica me levou ao Museu para ver o esqueleto gigante do Prof. Heitor! Eu achei demais — parece um chefe final de videogame!',
        en: 'Mom took me to the Museum to see Prof. Heitor’s giant skeleton! It was awesome—looks just like a video game final boss!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Você tem animais na sua fazenda, {name}? A Bia Ferraz disse que viu um coelho pulando perto da sua cerca hoje de manhã!',
        en: 'Do you have animals on your farm, {name}? Bia Ferraz said she spotted a bunny hopping near your fence this morning!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'O Bruno lá do Fliperama me ensinou um macete na Cobra da Bruma! Anota aí, {name}: 150 pontos liberam a Carta da Cobra — o Samuel demorou três dias pra conseguir, haha!',
        en: 'Bruno at the Arcade taught me a pro trick in Mist Serpent! Write it down, {name}: 150 points unlock the Serpent Card—it took Samuel three days to pull off, haha!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Ei, {name}! O Samuel disse que ninguém bate 300 no Quebra-Blocos Arcano nem 240 na Corrida de Carroças. Se você conseguir as cartas dessas máquinas, me mostra só pra eu rir da cara dele!',
        en: 'Hey, {name}! Samuel claimed nobody can hit 300 in Arcane Breakout or 240 in Wagon Rush. If you win those cabinet cards, show me just so I can laugh at his reaction!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Na Pesca Relâmpago precisa de 160 pontos, na Memória das Runas 100 pontos e na Garra 3 pelúcias diferentes! Eu e o Samuel somos melhores amigos, mas no placar não existe amizade, hehe!',
        en: 'Lightning Fishing takes 160 points, Rune Memory takes 100 points, and the Claw takes 3 unique plushies! Samuel and I are best friends, yet on the leaderboard there’s zero mercy, hehe!',
      },
    },
  ],
  samuel_fernandes: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Fala, {name}! O João Pedro tá contando vantagem de novo, né? Pode deixar: na Chuva de Meteoros a meta da Carta é 250 pts e eu passo disso com uma mão nas costas!',
        en: 'Hey, {name}! João Pedro is bragging again, huh? Don’t sweat it: Meteor Shower’s Card target is 250 pts and I clear that with one hand behind my back!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Anota o guia completo do Pixel & Vapor, {name}: Cobra da Bruma (150 pts), Quebra-Blocos Arcano (300 pts), Pesca Relâmpago (160 pts) e Corrida de Carroças (240 pts). Cada uma solta uma Carta exclusiva!',
        en: 'Here’s the full Pixel & Steam guide, {name}: Mist Serpent (150 pts), Arcane Breakout (300 pts), Lightning Fishing (160 pts), and Wagon Rush (240 pts). Every single one drops an exclusive Card!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Não subestima a Memória das Runas (100 pts) nem a Máquina de Garra (3 pelúcias únicas), {name}! O João Pedro gastou metade da mesada na Garra e ainda só pegou duas pelúcias diferentes, haha!',
        en: 'Don’t sleep on Rune Memory (100 pts) or the Claw Machine (3 unique plushies), {name}! João Pedro blew half his allowance on the Claw and still only has two different plushies, haha!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Brincadeiras à parte, o João Pedro é meu melhor parceiro de jogatina aqui em Cinzaverde. E meu irmãozinho Matheus Henrique vive torcendo pela gente com o estetoscópio dele no pescoço!',
        en: 'Jokes aside, João Pedro is my best gaming buddy in Cinzaverde. And my little brother Matheus Henrique cheers us on with his toy stethoscope slung around his neck!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Minha mãe Josélia só me libera pro Fliperama depois que eu ajudo o Matheus nas bandeiras e reviso os códigos do papai Rildo. Vale cada minuto quando a ficha cai na máquina!',
        en: 'Mom Josélia only lets me hit the Arcade after I help Matheus with his flags and review Dad Rildo’s computer notes. Worth every minute once the coin drops in the slot!',
      },
    },
  ],
  matheus_henrique: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Oi, {name}!! Você já tentou ganhar a minha Carta País Matheus no Quiz de Bandeiras? São 10 perguntas: acertando 10/10 leva a carta, e terminando todas mesmo se errar alguma eu te dou um pirulito bem gostoso!',
        en: 'Hi, {name}!! Have you tried winning my Matheus’s Country Card in the Flag Quiz? It’s 10 questions: get 10/10 for the card, and even if you miss any, finishing all 10 still earns you a yummy lollipop!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Eu também inventei o Quiz de Geografia com 10 perguntas por partida sobre continentes, mares, vizinhos e países sem mar! Quem gabaritar 10/10 leva a Carta Atlas dos Continentes — e quem terminar ganha um pirulito!',
        en: 'I also made a Geography Quiz with 10 questions per match on continents, seas, neighbors, and landlocked countries! Score 10/10 for the Continents Atlas Card—and finishing still wins a lollipop!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'E se você quiser uma brincadeira bem rapidinha, {name}, bora jogar Pedra, Papel e Tesoura em 5 rodadas! Quem fizer 5/5 leva a Carta Mão Relâmpago — e se terminar as 5 rodadas ganha um pirulito!',
        en: 'And if you want a super quick game, {name}, let’s play 5 rounds of Rock, Paper, Scissors! Win 5/5 for the Lightning Hand Card—and finishing all 5 rounds still gets you a lollipop!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Hoje fui visitar a mamãe Josélia e o Dr. Zenon na Clínica. Ele me deixou olhar uma folha no microscópio! Quando eu virar médico vou cuidar de toda a Vila de Cinzaverde!',
        en: 'Today I visited Mom Josélia and Dr. Zenon at the Clinic. He let me peek at a leaf under the microscope! When I become a doctor I’ll take care of all of Cinzaverde!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Meu irmão Samuel e o João Pedro ficam disputando quem é melhor no Fliperama, mas eu falei que o melhor jogo do mundo é descobrir onde fica cada país no mapa do papai Rildo!',
        en: 'My brother Samuel and João Pedro argue over who’s best at the Arcade, yet I told them the best game in the world is finding every country on Dad Rildo’s map!',
      },
    },
  ],
  maria_helena: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'A paz do céu esteja na sua lavoura, {name}! Rezei três terços hoje cedinho na Capela Católica para nenhuma praga chegar perto dos seus canteiros!',
        en: 'Heaven’s peace upon your fields, {name}! I prayed three rosaries at dawn inside the Catholic Chapel so no blight touches your garden beds!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Dizem por aí que tomar banho todo dia faz bem... bobagem moderna, {name}! Minha avó viveu noventa e oito anos passando só um paninho de lavanda nos domingos!',
        en: 'Folks claim bathing every day is healthy... modern nonsense, {name}! My grandmother lived to ninety-eight using only a lavender cloth on Sundays!',
      },
    },
    {
      expression: 'worried',
      text: {
        'pt-BR': 'Ai, {name}, esse Irmão Valdir gritando teorias malucas na Praça me dá dor de cabeça! Ainda bem que na nossa Capela Católica reina o silêncio e o incenso!',
        en: 'Oh my, {name}, that Brother Valdir shouting wild theories on the Square gives me a headache! Thank goodness our Catholic Chapel stays peaceful and fragrant with incense!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Se encontrar flores perfumadas pelo campo, traga um raminho para mim, {dear}! Rosas noturnas e lavanda deixam meu xale com aroma de jardim!',
        en: 'If you find sweet blossoms out in the fields, bring a sprig my way, {dear}! Night roses and lavender make my shawl smell like a garden!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'O Padre Tenório tem uma paciência de santo cuidando dos livros antigos da paróquia. Sempre ajudo a limpar os castiçais antes da missa!',
        en: 'Father Tenório has the patience of a saint caring for the old parish ledgers. I always help polish the candlesticks before mass!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Eu conhecia seu avô Alistair desde rapaz, {name}. Ele tinha o coração generoso e nunca passava pela Praça da Igreja sem cumprimentar cada morador.',
        en: 'I knew your grandfather Alistair since he was a young man, {name}. He had a generous heart and never crossed Church Square without greeting every soul.',
      },
    },
    {
      expression: 'worried',
      text: {
        'pt-BR': 'Por favor não me traga peixe nem chá quente demais, {name} — qualquer coisa que lembre água de bacia já me dá arrepios!',
        en: 'Please do not bring me fish or steamy liquids, {name}—anything that reminds me of bathwater gives me the shivers!',
      },
    },
  ],
  valdir: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Acorda, {name}!! Você já reparou que as gaivotas da praia nunca piscam?! Pegue um panfleto da verdade antes que o sinal do meu celular caia de novo!',
        en: 'Wake up, {name}!! Have you noticed the beach seagulls never blink?! Grab a truth flyer before my phone signal drops again!',
      },
    },
    {
      expression: 'worried',
      text: {
        'pt-BR': 'Não confie nesse relógio torto da Praça, {name}! Eu medi com meu celular: ele atrasa 0,03 segundos toda terça-feira para esconder a rotação do domo!',
        en: 'Do not trust that crooked Square Clock Tower, {name}! I timed it on my phone: it loses 0.03 seconds every Tuesday to hide the dome’s rotation!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Quando chove eu corro direto para dentro da Igreja Evangélica, {name} — primeiro porque molha meus panfletos, segundo porque o Pastor Jonas faz um cafezinho abençoado!',
        en: 'Whenever it rains I dash straight inside the Evangelical Church, {name}—first because my flyers get soggy, second because Pastor Jonas brews blessed coffee!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Já te contei que o Engenheiro Marcos tentou me explicar física usando um prumo? Eu respondi: "Se a Terra fosse redonda, a água do rio caía toda pro espaço!"',
        en: 'Did I tell you Engineer Marcos tried explaining physics to me with a plumb line? I told him: "If the Earth were round, all the river water would spill into space!"',
      },
    },
    {
      expression: 'worried',
      text: {
        'pt-BR': 'Se meu celular travar bem na hora da minha live sobre a Terra Plana, eu juro que perco a paciência de vez, {name}! Já estou no terceiro aparelho este ano!',
        en: 'If my phone freezes right during my Flat Earth livestream, I swear I will lose my temper completely, {name}! I am already on my third handset this year!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Apesar das minhas teorias, eu respeito muito seu trabalho na Fazenda Raiz-Funda, {name}. Pelo menos legumes de verdade não vêm com microchip escondido!',
        en: 'Conspiracies aside, I deeply respect your hard work on Deep-Root Farm, {name}. At least real homegrown veggies do not come with hidden microchips!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Você viu o Prof. Heitor lá no Museu com aquele esqueleto gigante? Eu tenho certeza de que aquilo é peça de museu plantada para distrair o povo da Praça!',
        en: 'Did you see Prof. Heitor inside the Museum with that giant skeleton? I am convinced it was planted there to distract everyone on the Square!',
      },
    },
  ],
  marcos: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Bons ventos na fazenda, {name}! Minha bancada está afiada e os pregos separados — quando quiser erguer ou reformar qualquer prédio, é só chamar!',
        en: 'Fair winds on the farm, {name}! My workbench is sharp and nails sorted—whenever you want to build or renovate any structure, just say the word!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'A madeira de cedro do Bosque Sussurrante tem uma fibra incrível para vigas de telhado. Seu Otávio Alencar me ensinou a escolher cada tábua no olho!',
        en: 'Cedar timber from Whispering Woods has incredible grain for roof beams. Mr. Otávio Alencar taught me how to pick every board by eye!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Gosto de deixar a cidade inteira brilhando, {name}. Reformar a Torre do Relógio e o Coreto traz alegria até para quem só passa tomando um café na Praça!',
        en: 'I love seeing the whole town shine, {name}. Restoring the Clock Tower and Gazebo brings smiles even to folks just strolling with coffee on the Square!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Se o galinheiro ou o celeiro ficarem pequenos para seus animais, lembre que faço reformas até o Nível 3 com mármore da Pedreira!',
        en: 'If your coop or barn ever feels snug for your animals, remember I build upgrades all the way to Level 3 using Quarry marble!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Sempre que termino uma obra de madrugada, fico olhando o nascer do sol bater no telhado novo às 06:00. Não existe sensação melhor no mundo!',
        en: 'Whenever I wrap up a build at dawn, I love watching the 06:00 sunrise hit the fresh roof. Best feeling in the world!',
      },
    },
  ],
  heitor: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Cada fósseis e relíquia que chega ao Museu de Cinzaverde ilumina um capítulo esquecido do nosso vale, {name}!',
        en: 'Every fossil and relic arriving at Cinzaverde Museum illuminates a forgotten chapter of our valley, {name}!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Estou revisando a catalogação de cerâmicas antigas encontradas na margem do rio aqui da Praça. O riacho sempre traz pequenas surpresas após a chuva!',
        en: 'I am reviewing ancient pottery shards found along the stream bank outside Church Square. The river always uncovers small surprises after rain!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Se você explorar os andares fundos das Minas da Montanha, {name}, guarde qualquer cristal ou relíquia incomum — o Museu paga ótimas recompensas por doações!',
        en: 'If you explore deep floors of the Mountain Mines, {name}, hold onto any unusual crystal or relic—the Museum grants generous rewards for donations!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Mônica Vasconcelos me emprestou um mapa colonial de Cinzaverde ontem. A ponte de madeira do jardim leste existe no mesmo lugar há mais de duzentos anos!',
        en: 'Mônica Vasconcelos lent me a colonial map of Cinzaverde yesterday. The wooden bridge in the eastern garden has stood in the same spot for over two centuries!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'O silêncio de mármore aqui dentro é ótimo para estudar, mas ver moradores e viajantes admirando as vitrines dá vida de verdade ao Museu!',
        en: 'The quiet marble halls are great for research, yet seeing townsfolk and travelers admiring the exhibits is what truly brings the Museum to life!',
      },
    },
  ],
  clara: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Acabei de tirar uma fornada de pão de ervas quentinho, {name}! O cheiro já atravessou a Praça inteira e atraiu até o gato da vila para a porta!',
        en: 'I just pulled a steaming batch of herb bread from the oven, {name}! The scent drifted across the whole Square and even drew the village cat to my door!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Lembra das sementes da estação, {name}? Plantar cedo garante várias colheitas antes de o clima virar — e eu sempre compro ou processo sua farinha com prazer!',
        en: 'Keep an eye on seasonal seeds, {name}! Planting early guarantees extra harvests before the weather turns—and I am always happy to bake with your flour!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Seu avô Alistair adorava sentar no balcão da Padaria no fim da tarde contando histórias sobre a Fazenda Raiz-Funda. Você tem o mesmo brilho determinado nos olhos!',
        en: 'Your grandfather Alistair loved sitting at the Bakery counter late afternoons sharing tales of Deep-Root Farm. You have that exact same determined spark!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Hoje cedo a Dona Cecília Alencar trocou uma receita de geleia de morango comigo. Se você colher morangos do muro, vai ser festa na cozinha!',
        en: 'Earlier today Mrs. Cecília Alencar swapped a strawberry jam recipe with me. Once you harvest wall strawberries, it will be a feast in the kitchen!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Sempre guardo um pedacinho de torta para o Sr. Bento Relojoeiro quando ele passa ajustando as engrenagens da Torre. Ninguém trabalha bem de estômago vazio!',
        en: 'I always save a slice of pie for Mr. Bento the Clockmaker whenever he passes by tuning the Tower gears. Nobody works well on an empty stomach!',
      },
    },
  ],
  gideon: [
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Fico aqui de sentinela no portão leste observando cada nuvem que cruza o vale, {name}. Enquanto minhas palhas estiverem firmes, corvo nenhum rouba sua plantação!',
        en: 'I stand watch by the east gate tracking every cloud across the valley, {name}. As long as my straw holds firm, no crow steals your harvest!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Sabe o que me deixa orgulhoso, {name}? Ver a Fazenda Raiz-Funda voltando a respirar com horta regada, árvores frutíferas e o som da enxada na terra!',
        en: 'Know what makes this old scarecrow proud, {name}? Watching Deep-Root Farm breathe again with watered beds, fruit boughs, and the rhythm of a hoe in rich soil!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Os pássaros que voam sobre o riacho me contam fofocas da cidade inteira, {name}. Hoje ouvi que o Irmão Valdir quase derrubou o celular na fonte!',
        en: 'The birds wheeling over the creek bring me gossip from all over town, {name}. Today I heard Brother Valdir nearly dropped his phone in the fountain!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Se tiver dúvida do que fazer no dia, abra o Diário de Cinzaverde — tem missões de moradores, receitas, álbum de pesca e mapa do vale inteirinho!',
        en: 'Whenever you wonder what to tackle next, open your Cinzaverde Ledger—villager quests, recipes, fishing album, and the full valley map are all right inside!',
      },
    },
  ],
  bartolomeu: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Ah, {name}! Como prefeito de Cinzaverde, fico encantado vendo o movimento econômico crescer na Praça. Cada caixa de envio sua faz a cidade prosperar!',
        en: 'Ah, {name}! As Mayor of Cinzaverde, I am delighted seeing commerce thrive on the Square. Every shipping crate you send lifts the entire town!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Vitor Vasconcelos passou a manhã inteira conferindo os livros fiscais comigo. Confesso que prefiro muito mais inaugurar festivais no Coreto do que assinar guias!',
        en: 'Vitor Vasconcelos spent all morning auditing tax ledgers with me. Truth be told, I much prefer opening festivals at the Gazebo over signing vouchers!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Já deu uma olhada no Mural de Avisos em frente à Prefeitura, {name}? Sempre publico decretos cívicos e encomendas com ótimas recompensas em Selos!',
        en: 'Have you checked the Notice Board outside Town Hall, {name}? I regularly post civic decrees and town requests with handsome Seal rewards!',
      },
    },
    {
      expression: 'worried',
      text: {
        'pt-BR': 'Entre nós, {name}... se um dia você trouxer morangos frescos da fazenda para a Prefeitura, prometo não contar para ninguém que o prefeito tem fraco por sobremesa!',
        en: 'Between us, {name}... if you ever bring fresh farm strawberries to Town Hall, I promise not to tell anyone the Mayor has a sweet tooth!',
      },
    },
  ],
  helena: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'O fogo da forja está no ponto hoje, {name}! Traga barras de cobre, ferro ou ouro quando quiser elevar sua picareta, machado, enxada ou regador!',
        en: 'The furnace is blazing at peak heat today, {name}! Bring copper, iron, or gold bars whenever you want to upgrade your pickaxe, axe, hoe, or watering can!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Muita gente subestima uma boa têmpera, {name}. Uma ferramenta bem forjada economiza metade da sua energia na lida diária da fazenda.',
        en: 'Folks underestimate proper tempering, {name}. A well-forged tool saves half your stamina across a long day of farm work.',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'À noite gosto de passar no Lampião Torto para uma partida de sinuca com o Bruto e o Mateus. Depois de bater martelo o dia todo, nada melhor!',
        en: 'Evenings I like dropping by the Crooked Lantern for a pool match with Bruto and Mateus. After swinging a hammer all day, nothing beats it!',
      },
    },
  ],
  silas: [
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'As raízes lunares e cogumelos do pântano reagem de forma fascinante à pressão atmosférica, {name}. O laboratório está sempre aberto para curiosos.',
        en: 'Lunar roots and swamp mushrooms react fascinatingly to barometric pressure, {name}. My dispensary is always open to curious minds.',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Se tiver funcho-de-cinza ou ervas raras sobrando, traga para a destilação, {name} — preparo tônicos que dobram seu fôlego nas expedições!',
        en: 'If you have spare ash-fennel or rare herbs, bring them for distilling, {name}—I brew tonics that double your stamina on expeditions!',
      },
    },
  ],
  tenorio: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Que a serenidade acompanhe seus passos, {name}. As portas da Capela Católica estão sempre abertas para silêncio, gratidão e obras de caridade.',
        en: 'May serenity walk beside you, {name}. The Catholic Chapel doors remain ever open for quiet reflection, gratitude, and charity.',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'O sino da nossa capela ecoa até a Fazenda Raiz-Funda ao meio-dia. Gosto de pensar que ele lembra a todos de fazer uma pausa e respirar fundo.',
        en: 'Our chapel bell carries all the way to Deep-Root Farm at noon. I like to think it reminds everyone to pause and draw a calm breath.',
      },
    },
  ],
  vespera: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Sinto o cheiro de terra recém-arada nas suas botas, {name}. A floresta e o pântano gostam de quem trata os ciclos da natureza com respeito!',
        en: 'I smell freshly turned earth on your boots, {name}. Both woods and swamp favor those who treat nature’s cycles with respect!',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Os cogumelos fosforescentes que crescem aqui no Pântano da Bruma guardam luz de estrelas caídas — ótimos para poções de clareza e vigor!',
        en: 'The phosphorescent mushrooms sprouting in Mist Swamp hold fallen starlight—splendid for potions of clarity and vigor!',
      },
    },
  ],
  samira: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Bem-vindo(a), {name}! Um novo corte ou cuidado no Salão renova o carisma e abre portas em toda Cinzaverde — passe na cadeira quando quiser brilhar!',
        en: 'Welcome, {name}! A fresh cut or style at the Salon lifts your charisma and opens doors across Cinzaverde—hop in the chair whenever you want to shine!',
      },
    },
    {
      expression: 'happy',
      text: {
        'pt-BR': 'No Salão a gente escuta todas as novidades do vale antes mesmo de virarem manchete na TV! Hoje todo mundo só fala do quanto sua fazenda está bonita!',
        en: 'At the Salon we hear every valley rumor before it even hits the TV news! Today everyone is raving about how lovely your farm looks!',
      },
    },
  ],
  bento: [
    {
      expression: 'happy',
      text: {
        'pt-BR': 'Tique-taque, {name}! Cada engrenagem da Torre do Relógio trabalha em harmonia, assim como cada morador de Cinzaverde quando nos ajudamos.',
        en: 'Tick-tock, {name}! Every gear in the Clock Tower moves in harmony, just like the townsfolk of Cinzaverde when we look out for one another.',
      },
    },
    {
      expression: 'neutral',
      text: {
        'pt-BR': 'Cuide bem das flores e das árvores ao redor da Praça, {name}. O tempo recompensa quem planta com paciência!',
        en: 'Tend the blossoms and trees around the Square kindly, {name}. Time always rewards those who plant with patience!',
      },
    },
  ],
};

/**
 * Builds contextual bilingual dialogue reacting to Rain/Storm weather,
 * the 4 Seasons (Spring, Summer, Autumn, Winter), Time of Day, Heart Level,
 * Valley Milestones, and Hidden Karma (Goodness vs. Evil).
 * Also reinforces Catholic vs. Evangelical church exclusivity across devout villagers.
 */
export function buildReactiveContextDialogue(
  npcId: NpcId,
  ctx: DialogueReactiveContext,
  counter: number
): Record<string, DialogueNode> | null {
  const isRaining = ctx.weather === 'rain' || ctx.weather === 'storm';

  // Priority 0: Expanded NPC-specific daily lines + dynamic time/heart/milestone rotation
  // Ensures 12-20 distinct contextual lines per NPC before ever looping!
  const npcPool = EXPANDED_NPC_DAILY_POOLS[npcId];
  const dynamicPool: Array<{ expression: PortraitExpression; text: Record<Language, string> }> = [];
  if (npcPool) {
    dynamicPool.push(...npcPool);
  }
  if (ctx.timeOfDay === 'morning') {
    dynamicPool.push({
      expression: 'happy',
      text: {
        'pt-BR': 'Bom dia, {name}! O ar fresco da manhã em Cinzaverde é a melhor hora para organizar as tarefas do dia antes do sol subir.',
        en: 'Good morning, {name}! Crisp morning air in Cinzaverde is the finest time to line up your chores before the sun climbs high.',
      },
    });
  } else if (ctx.timeOfDay === 'afternoon') {
    dynamicPool.push({
      expression: 'neutral',
      text: {
        'pt-BR': 'Boa tarde, {name}! A movimentação na Praça está ótima hoje — nada como uma pausa rápida para prosear entre uma tarefa e outra.',
        en: 'Good afternoon, {name}! The Square is lively today—nothing beats a brief chat between chores.',
      },
    });
  } else if (ctx.timeOfDay === 'evening') {
    dynamicPool.push({
      expression: 'happy',
      text: {
        'pt-BR': 'Boa noite, {name}! Quando os lampiões da vila acendem e a brisa esfria, Cinzaverde inteira ganha um encanto especial.',
        en: 'Good evening, {name}! Once the town streetlamps flicker on and the breeze cools, all of Cinzaverde takes on a quiet charm.',
      },
    });
  }
  if ((ctx.hearts ?? 0) >= 5) {
    dynamicPool.push({
      expression: 'happy',
      text: {
        'pt-BR': 'É sempre um alívio ver você por perto, {name}. Depois de tudo que compartilhamos neste vale, considero você parte da minha família!',
        en: 'It is always a comfort seeing you nearby, {name}. After everything we have shared in this valley, I consider you family!',
      },
    });
  } else if ((ctx.hearts ?? 0) >= 2) {
    dynamicPool.push({
      expression: 'happy',
      text: {
        'pt-BR': 'Que bom encontrar você hoje, {name}! Nossa amizade cresceu tanto desde o dia em que você chegou à Fazenda Raiz-Funda.',
        en: 'So lovely running into you today, {name}! Our friendship has grown so much since you first arrived at Deep-Root Farm.',
      },
    });
  }
  if (ctx.activeConstructionName) {
    dynamicPool.push({
      expression: 'happy',
      text: {
        'pt-BR': `Vi os andaimes do Engenheiro Marcos hoje — mal posso esperar para ver "${ctx.activeConstructionName['pt-BR']}" pronto amanhã às 06:00, {name}!`,
        en: `I saw Engineer Marcos’s scaffolding today—I cannot wait to see "${ctx.activeConstructionName.en}" finished tomorrow at 06:00, {name}!`,
      },
    });
  }
  if ((ctx.museumDonatedCount ?? 0) >= 3) {
    dynamicPool.push({
      expression: 'happy',
      text: {
        'pt-BR': `Todo mundo está comentando das ${ctx.museumDonatedCount} peças que você já doou ao Museu do Prof. Heitor, {name}! Orgulho de Cinzaverde!`,
        en: `Everyone is talking about the ${ctx.museumDonatedCount} exhibits you donated to Prof. Heitor’s Museum, {name}! Pride of Cinzaverde!`,
      },
    });
  }
  if ((ctx.mineBestFloor ?? 0) >= 5) {
    dynamicPool.push({
      expression: 'neutral',
      text: {
        'pt-BR': `Ouvi dizer que você já chegou ao andar ${ctx.mineBestFloor} das Minas da Montanha, {name}! Haja coragem — leve sempre boa comida na mochila!`,
        en: `Word spread that you already reached floor ${ctx.mineBestFloor} of the Mountain Mines, {name}! Bold move—always pack plenty of food!`,
      },
    });
  }

  // Rotate cleanly through the expanded daily pool on alternating talks so weather/season/morality also shine
  if (dynamicPool.length > 0 && counter % 3 !== 0) {
    const picked = dynamicPool[counter % dynamicPool.length];
    return {
      reactive: {
        id: 'reactive',
        speakerId: npcId,
        expression: picked.expression,
        text: picked.text,
        nextNodeId: null,
      },
    };
  }

  // Priority 1 (on rain days): Weather-reactive lines
  if (isRaining && counter % 2 === 0) {
    const rainLines: Partial<Record<NpcId, { expression: PortraitExpression; text: Record<Language, string> }>> = {
      clara: {
        expression: 'happy',
        text: {
          'pt-BR': ctx.isIndoors
            ? 'Que chuvinha abençoada lá fora, {name}! Nada combina mais com tempestade do que pão quente saindo do forno da Padaria.'
            : 'Corra para o abrigo, {name}! Com esta chuva boa suas plantações ficam regadas sozinhas — aproveite para tomar um chá quentinho!',
          en: ctx.isIndoors
            ? 'What blessed rain outside, {name}! Nothing pairs better with a storm than warm bread fresh from the Bakery oven.'
            : 'Hurry under shelter, {name}! With this steady rain your crops water themselves—go enjoy a warm mug of tea!',
        },
      },
      helena: {
        expression: 'happy',
        text: {
          'pt-BR': 'Chuva forte lá fora faz a brasa da Ferraria parecer duas vezes mais acolhedora, {name}. Só não deixe o ferro enferrujar!',
          en: 'Heavy rain outside makes the Blacksmith forge feel twice as cozy, {name}. Just keep your iron tools dry so they do not rust!',
        },
      },
      henrique: {
        expression: 'neutral',
        text: {
          'pt-BR': 'Com esta umidade toda, {name}, os esporos da Bruma ficam mais densos. Enxugue bem as botas antes de sair — eu e a Enfermeira Josélia não queremos você gripado!',
          en: 'With all this damp weather, {name}, Mist spores grow denser. Dry your boots properly—Nurse Josélia and I do not want you catching a chill!',
        },
      },
      joselia: {
        expression: 'happy',
        text: {
          'pt-BR': 'Chuva assim deixa a Clínica calma e cheirando a chá de camomila, {name}! Já liguei para o Rildo lembrar o Samuel e o Matheus Henrique de fecharem as janelas!',
          en: 'Rain like this keeps the Clinic calm and smelling of chamomile tea, {name}! I already reminded Rildo to have Samuel and Matheus Henrique shut the windows!',
        },
      },
      maria_helena: {
        expression: 'worried',
        text: {
          'pt-BR': 'Misericórdia, {name}!! Fecha essa porta direito! Se uma gota dessa chuva cair na minha cabeça, é quase um BANHO forçado — Deus me livre de tanta água!!',
          en: 'Mercy, {name}!! Shut that door tight! If a single raindrop hits my head it is practically a forced BATH—heaven forbid so much water!!',
        },
      },
      tenorio: {
        expression: 'happy',
        text: {
          'pt-BR': 'O som da chuva nos vitrais da Capela Católica é uma prece por si só, {name}. Fique abrigado o tempo que precisar.',
          en: 'The sound of rain tapping our Catholic Chapel stained glass is a prayer in itself, {name}. Stay sheltered as long as you wish.',
        },
      },
      marcos: {
        expression: 'neutral',
        text: {
          'pt-BR': 'Dia de chuva é dia de revisar projetos na Oficina, {name} — e garantir que o telhado da Igreja Evangélica não tenha nenhuma goteira pro culto!',
          en: 'Rainy days are for reviewing Workshop blueprints, {name}—and making sure the Evangelical Church roof has zero leaks before service!',
        },
      },
      pastor_jonas: {
        expression: 'happy',
        text: {
          'pt-BR': 'A chuva rega a terra sem fazer acepção de pessoas, {name}. Nossa Igreja Evangélica está quentinha e seca para quem quiser descansar!',
          en: 'Rain waters every field alike, {name}. Our Evangelical Church is warm and dry for anyone seeking rest!',
        },
      },
      valdir: {
        expression: 'worried',
        text: {
          'pt-BR': 'Essa chuva não é natural não, {name}!! Estão molhando meus panfletos amarelos de propósito para silenciar a verdade!!',
          en: 'This rain is NOT natural, {name}!! They are soaking my yellow flyers on purpose to silence the truth!!',
        },
      },
      gideon: {
        expression: 'happy',
        text: {
          'pt-BR': 'Dia de chuva economiza o regador e enche o rio de peixes graúdos, {name}! Seu avô sempre aproveitava temporais para explorar as Minas.',
          en: 'Rainy days save your watering can and bring big fish upriver, {name}! Your grandfather always used storms to explore the Mines.',
        },
      },
      livia: {
        expression: 'happy',
        text: {
          'pt-BR': 'Adoro estudar os catálogos da Biblioteca ouvindo a chuva lá fora, {name}. Mais tarde vou até a Capela Católica acender uma vela de agradecimento.',
          en: 'I love studying Library ledgers while listening to the rain outside, {name}. Later I will head to the Catholic Chapel to light a candle of thanks.',
        },
      },
    };
    const picked = rainLines[npcId] ?? {
      expression: 'neutral' as PortraitExpression,
      text: {
        'pt-BR': ctx.isIndoors
          ? 'Ainda bem que estamos abrigados desta chuva, {name}! Ao menos sua lavoura em Raiz-Funda não precisa de rega hoje.'
          : 'Que temporal em Cinzaverde, {name}! Cuide para não pegar friagem — pelo menos suas plantações estão bem regadas!',
        en: ctx.isIndoors
          ? 'Good thing we are sheltered from this rain, {name}! At least your Deep-Root crops need no watering today.'
          : 'Quite the downpour over Cinzaverde, {name}! Stay warm—at least your crops are thoroughly watered today!',
      },
    };
    return {
      reactive: {
        id: 'reactive',
        speakerId: npcId,
        expression: picked.expression,
        text: picked.text,
        nextNodeId: null,
      },
    };
  }

  // Priority 2: Hidden Karma / Morality Reactions (Goodness <= -25 OR Evil >= 25)
  if ((ctx.morality <= -25 || ctx.morality >= 25) && counter % 2 === 1) {
    const isGood = ctx.morality <= -25;
    if (isGood) {
      const goodLines: Partial<Record<NpcId, { expression: PortraitExpression; text: Record<Language, string> }>> = {
        henrique: {
          expression: 'happy',
          text: {
            'pt-BR': 'Impressionante, {name}! Seu vigor físico e sua postura estão extraordinários ultimamente — a bondade sincera faz um bem mensurável à saúde!',
            en: 'Remarkable, {name}! Your physical stamina and posture look extraordinary lately—genuine kindness has a measurable effect on one’s health!',
          },
        },
        joselia: {
          expression: 'happy',
          text: {
            'pt-BR': 'Você está radiante de energia boa, {name}! Toda a vila comenta sobre o carinho com que você trata os vizinhos e os animais da fazenda!',
            en: 'You are radiating such healthy energy, {name}! The whole village talks about how gently you care for neighbors and farm animals alike!',
          },
        },
        tenorio: {
          expression: 'happy',
          text: {
            'pt-BR': 'Há uma serenidade luminosa em seus passos, {name}. Que sua bondade silenciosa continue abençoando cada lar de Cinzaverde.',
            en: 'A luminous serenity follows your footsteps, {name}. May your quiet goodness continue blessing every home in Cinzaverde.',
          },
        },
        pastor_jonas: {
          expression: 'happy',
          text: {
            'pt-BR': 'O seu bom coração dispensa discursos, {name}! Dá para ver no brilho dos seus olhos o vigor de quem caminha em paz.',
            en: 'Your kind heart needs no speeches, {name}! One can see in your eyes the strength of someone walking in peace.',
          },
        },
        clara: {
          expression: 'happy',
          text: {
            'pt-BR': 'Nossa, {name}, você anda com um passo tão leve e saudável! A alegria que você espalha em Cinzaverde volta em dobro em disposição!',
            en: 'My goodness, {name}, your step looks so brisk and healthy! The joy you spread across Cinzaverde comes right back in vitality!',
          },
        },
        maria_helena: {
          expression: 'happy',
          text: {
            'pt-BR': 'Que aura limpa e abençoada você tem, {dear} {name} — e olha que nem precisou exagerar na água do chuveiro para brilhar assim!',
            en: 'What a pure, blessed aura you carry, {dear} {name}—and you did not even need to overdo the shower water to shine like that!',
          },
        },
        shadow_merchant: {
          expression: 'sarcastic',
          text: {
            'pt-BR': 'Argh... esse seu brilho de bom samaritano quase ofusca minha lanterna nos esgotos, {name}. Negócios sombrios não combinam com santos.',
            en: 'Ugh... that good-samaritan glow of yours nearly blinds my lantern down in the sewers, {name}. Shadow deals rarely suit saints.',
          },
        },
      };
      const picked = goodLines[npcId] ?? {
        expression: 'happy' as PortraitExpression,
        text: {
          'pt-BR': 'Você parece cheio(a) de energia e saúde hoje, {name}! Toda Cinzaverde sente a diferença da sua gentileza.',
          en: 'You look bursting with energy and health today, {name}! All of Cinzaverde feels the warmth of your kindness.',
        },
      };
      return {
        reactive: {
          id: 'reactive',
          speakerId: npcId,
          expression: picked.expression,
          text: picked.text,
          nextNodeId: null,
        },
      };
    } else {
      // High Evil (>= +25): kind NPCs react colder, comment on dark rumors / deforestation / sewer deals
      const evilLines: Partial<Record<NpcId, { expression: PortraitExpression; text: Record<Language, string> }>> = {
        shadow_merchant: {
          expression: 'happy',
          text: {
            'pt-BR': 'Heh... excelente, {name}. O subsolo reconhece quem sabe jogar pesado — continue trazendo mercadorias aqui para os Esgotos que pago 15% acima do normal!',
            en: 'Heh... excellent, {name}. The underground rewards bold players—keep bringing goods down to the Sewers and I will pay 15% above normal!',
          },
        },
        vespera: {
          expression: 'dark',
          text: {
            'pt-BR': 'Sinto o cheiro de névoa proibida nas suas mãos, {name}... O lucro rápido sempre cobra um preço silencioso na alma do vale.',
            en: 'I smell forbidden mist on your hands, {name}... Fast profit always claims a quiet toll from the valley’s soul.',
          },
        },
        henrique: {
          expression: 'worried',
          text: {
            'pt-BR': 'Seja breve, {name}. Chegaram boatos tristes à Clínica sobre árvores derrubadas sem replantio e negócios estranhos perto dos Esgotos...',
            en: 'Be brief, {name}. Sad rumors reached the Clinic about trees cut without replanting and shady dealings near the Sewers...',
          },
        },
        joselia: {
          expression: 'worried',
          text: {
            'pt-BR': 'Ah... oi, {name}. Desculpe, hoje estou um pouco reservada. As crianças ficaram assustadas com os boatos sombrios rondando sua fazenda...',
            en: 'Oh... hi, {name}. Sorry, I am keeping my distance today. The children were frightened by the dark rumors circling your farm...',
          },
        },
        tenorio: {
          expression: 'worried',
          text: {
            'pt-BR': 'A sombra tem crescido ao seu redor, {name}. O dinheiro fácil das trevas nunca sacia o coração — ainda há tempo de mudar o rumo.',
            en: 'Shadow has been gathering around you, {name}. Easy coin from darkness never satisfies the heart—there is still time to turn back.',
          },
        },
        pastor_jonas: {
          expression: 'worried',
          text: {
            'pt-BR': 'Fico triste em dizer isso, {name}, mas o vale anda ferido pelos boatos de desmatamento e frieza. Minhas orações continuam abertas para o seu arrependimento.',
            en: 'It grieves me to say this, {name}, yet the valley hurts from tales of deforestation and cruelty. My prayers remain open for your change of heart.',
          },
        },
        clara: {
          expression: 'worried',
          text: {
            'pt-BR': 'Oh... é você, {name}. Seu avô amava tanto cada árvore e animal deste vale... dói ouvir o que andam sussurrando sobre você na Praça.',
            en: 'Oh... it is you, {name}. Your grandfather loved every tree and creature in this valley... it hurts hearing what folks whisper about you in the Square.',
          },
        },
        bento: {
          expression: 'angry',
          text: {
            'pt-BR': 'Não chegue perto dos meus canteiros se continuar derrubando a mata e maltratando os bichos, {name}! A terra tem memória longa!',
            en: 'Stay clear of my flowerbeds if you keep stripping the woods and harming creatures, {name}! The soil has a long memory!',
          },
        },
      };
      const picked = evilLines[npcId] ?? {
        expression: 'worried' as PortraitExpression,
        text: {
          'pt-BR': 'Hm... prefiro não demorar na conversa hoje, {name}. Andam correndo boatos pesados sobre coisas sombrias acontecendo perto da sua fazenda...',
          en: 'Hm... I would rather not linger today, {name}. Heavy rumors have been swirling about dark deeds around your farm...',
        },
      };
      return {
        reactive: {
          id: 'reactive',
          speakerId: npcId,
          expression: picked.expression,
          text: picked.text,
          nextNodeId: null,
        },
      };
    }
  }

  // Priority 3: 4 Seasons Reactive Lines (Spring / Summer / Autumn / Winter)
  const seasonByNpc: Partial<Record<NpcId, Record<SeasonId, Record<Language, string>>>> = {
    gideon: {
      spring: {
        'pt-BR': 'A Primavera acordou o solo de Raiz-Funda, {name}! Hora perfeita para plantar Nabo-da-Bruma e ver as pétalas rosas cruzarem a ponte!',
        en: 'Spring has awakened Deep-Root soil, {name}! Prime time to sow Mist Turnips and watch pink blossoms drift across the bridge!',
      },
      summer: {
        'pt-BR': 'Sol alto de Verão no vale, {name}! As cerejeiras carregam e o Morango-do-Muro rende colheita atrás de colheita!',
        en: 'High Summer sun over the valley, {name}! Fruit boughs hang heavy and Wall Strawberries keep yielding harvest after harvest!',
      },
      autumn: {
        'pt-BR': 'Folhas douradas de Outono cobrindo as trilhas, {name}... O Funcho-de-Cinza fica mais perfumado do que nunca nesta época!',
        en: 'Golden Autumn leaves carpet the trails, {name}... Ash Fennel smells sweeter than ever this time of year!',
      },
      winter: {
        'pt-BR': 'O Inverno cobriu Cinzaverde de branco, {name}! Com menos trabalho na enxada, aproveite para descer fundo nas Minas e reforçar as ferramentas!',
        en: 'Winter has blanketed Cinzaverde in white, {name}! With calmer fields, take the chance to delve deep into the Mines and upgrade your tools!',
      },
    },
    clara: {
      spring: {
        'pt-BR': 'Na Primavera a Padaria cheira a mel e flores frescas, {name}! Todo mundo acorda mais cedo para a Feira da Colheita.',
        en: 'In Spring the Bakery smells of honey and fresh blossoms, {name}! Everyone wakes early for the Harvest Fair.',
      },
      summer: {
        'pt-BR': 'Este calor de Verão pede torta gelada de morango e suco fresco, {name}! Cuidado para não exagerar no sol sem beber água!',
        en: 'This Summer heat calls for chilled strawberry tart and fresh juice, {name}! Careful not to overwork under the sun!',
      },
      autumn: {
        'pt-BR': 'O Outono é minha estação favorita no forno, {name}: pão rústico, sopa cremosa de nabo e o cheiro de folha seca na praça!',
        en: 'Autumn is my favorite baking season, {name}: crusty loaves, creamy turnip soup, and crisp dry leaves on the square!',
      },
      winter: {
        'pt-BR': 'No Inverno deixo a porta da Padaria entreaberta para o calor do forno aquecer quem passa na neve, {name}!',
        en: 'In Winter I keep the Bakery warm so oven heat welcomes everyone braving the snow, {name}!',
      },
    },
    helena: {
      spring: {
        'pt-BR': 'Primavera é temporada de afiar enxadas e regadores, {name}! Se alguma ferramenta quebrar, traga na Ferraria que eu recupero por uma fração do preço.',
        en: 'Spring is hoe-and-can sharpening season, {name}! If any tool breaks, bring it to the Forge and I will repair it for a fraction of its cost.',
      },
      summer: {
        'pt-BR': 'Trabalhar diante da forja no Verão exige braço forte, {name} — mas nada segura o calor de quem forja aço verdadeiro!',
        en: 'Working beside the furnace in Summer takes grit, {name}—yet nothing stops a smith forging true steel!',
      },
      autumn: {
        'pt-BR': 'O vento fresco do Outono deixa a Ferraria na temperatura perfeita para temperar lâminas e picaretas, {name}!',
        en: 'Crisp Autumn winds keep the Smithy at the ideal temperature for tempering blades and pickaxes, {name}!',
      },
      winter: {
        'pt-BR': 'No Inverno todo mundo adora visitar a Ferraria só para esquentar as mãos perto da bigorna, {name}! Haha!',
        en: 'In Winter everyone suddenly visits the Forge just to warm their hands by the anvil, {name}! Haha!',
      },
    },
    henrique: {
      spring: {
        'pt-BR': 'Na Primavera aumentam os casos de alergia ao pólen da Bruma, {name} — traga ervas frescas se sentir cansaço.',
        en: 'Spring brings a spike in Mist pollen allergies, {name}—stop by the Clinic if fatigue catches up with you.',
      },
      summer: {
        'pt-BR': 'O Verão acelera o metabolismo no campo, {name}. Eu e a Enfermeira Josélia recomendamos bastante hidratação e pausas à sombra.',
        en: 'Summer speeds up exertion in the fields, {name}. Nurse Josélia and I recommend plenty of hydration and shade breaks.',
      },
      autumn: {
        'pt-BR': 'Com a queda das temperaturas no Outono, {name}, minhas amostras de esporos mudam de cor no microscópio — fascinante!',
        en: 'As Autumn temperatures dip, {name}, my spore samples shift hue under the microscope—fascinating!',
      },
      winter: {
        'pt-BR': 'No Inverno as noites congelantes drenam energia rápido, {name}. Mantenha sopas quentes na mochila antes de ir às Minas!',
        en: 'In Winter freezing nights drain stamina fast, {name}. Keep hot soups in your pack before heading into the Mines!',
      },
    },
    joselia: {
      spring: {
        'pt-BR': 'O Matheus Henrique adora a Primavera, {name} — ele corre atrás das pétalas na praça dizendo que são "remédios mágicos"!',
        en: 'Matheus Henrique adores Spring, {name}—he chases petals on the square calling them "magic medicine"!',
      },
      summer: {
        'pt-BR': 'No Verão o Rildo leva os meninos para tomar brisa na Praia depois do expediente na Clínica, {name}!',
        en: 'In Summer Rildo takes the boys to feel the Beach breeze once my Clinic shift ends, {name}!',
      },
      autumn: {
        'pt-BR': 'No Outono eu preparo litros de chá de ervas para a Família Fernandes inteira, {name} — o vento fica bem fresquinho!',
        en: 'In Autumn I brew whole pots of herbal tea for the Fernandes Family, {name}—that breeze turns crisp fast!',
      },
      winter: {
        'pt-BR': 'No Inverno coloco cachecol duplo no Samuel e no Matheus Henrique antes de saírem de casa, {name}! Cuide-se bem no frio!',
        en: 'In Winter I wrap double scarves on Samuel and Matheus Henrique before they step outside, {name}! Stay warm in the cold!',
      },
    },
    maria_helena: {
      spring: {
        'pt-BR': 'A Primavera é abençoada, {dear} {name}: tantas flores perfumadas que ninguém nem repara que já faz semanas que não encosto num sabonete!',
        en: 'Spring is truly blessed, {dear} {name}: so many fragrant flowers that nobody even notices I have not touched soap in weeks!',
      },
      summer: {
        'pt-BR': 'Neste calor de Verão o pessoal insiste que eu tome banho, {name}... absurdo! Basta me abanar no adro da Capela Católica com um raminho de lavanda!',
        en: 'In this Summer heat folks keep insisting I take a bath, {name}... absurd! Fanning myself by the Catholic Chapel with a lavender sprig is plenty!',
      },
      autumn: {
        'pt-BR': 'O Outono é divino, {dear}! Ventinho fresco, xale bem fechado e nenhuma desculpa para alguém me sugerir água fria!',
        en: 'Autumn is divine, {dear}! Cool breeze, snug shawl, and zero excuses for anyone suggesting cold water!',
      },
      winter: {
        'pt-BR': 'Abençoado seja o Inverno, {name}!! Ninguém em sã consciência toma banho neste frio — finalmente a cidade inteira concorda comigo!',
        en: 'Blessed be Winter, {name}!! Nobody in their right mind bathes in this cold—finally the whole town agrees with me!',
      },
    },
    tenorio: {
      spring: {
        'pt-BR': 'Na Primavera a natureza renova o pacto de esperança, {name}. Nossos vitrais da Capela Católica brilham mais vivos que nunca.',
        en: 'In Spring nature renews its covenant of hope, {name}. Our Catholic Chapel stained glass shines brighter than ever.',
      },
      summer: {
        'pt-BR': 'O sol do Verão ilumina até os cantos mais antigos da Praça, {name}. Que ele aqueça também suas colheitas.',
        en: 'Summer sunshine reaches even the oldest corners of the Square, {name}. May it warm your harvests as well.',
      },
      autumn: {
        'pt-BR': 'O Outono nos ensina a agradecer por cada fruto colhido antes do recolhimento do frio, {name}.',
        en: 'Autumn teaches us to give thanks for every gathered fruit before the quiet of winter arrives, {name}.',
      },
      winter: {
        'pt-BR': 'No silêncio da neve de Inverno, {name}, as velas da Capela Católica ficam acesas para guiar cada viajante.',
        en: 'In the hush of Winter snow, {name}, the Catholic Chapel candles stay lit to guide every traveler.',
      },
    },
    marcos: {
      spring: {
        'pt-BR': 'Primavera é a melhor época para erguer galinheiros e cercas novas, {name} — o solo firma direitinho!',
        en: 'Spring is the finest season to raise coops and fresh fences, {name}—the ground sets solid!',
      },
      summer: {
        'pt-BR': 'Com os dias longos de Verão dá para adiantar obras na Fazenda e ainda ensaiar o louvor na Igreja Evangélica, {name}!',
        en: 'Long Summer days let me speed through Farm builds and still make worship practice at the Evangelical Church, {name}!',
      },
      autumn: {
        'pt-BR': 'No Outono corto madeira bem seca para as reformas de Inverno, {name}. Se quiser ampliar sua casa, a Oficina está pronta!',
        en: 'In Autumn I mill dry timber for Winter renovations, {name}. Whenever you want to expand your house, the Workshop is ready!',
      },
      winter: {
        'pt-BR': 'Neve no telhado testa qualquer carpintaria, {name} — orgulho de dizer que nenhuma casa de Cinzaverde rangiu neste Inverno!',
        en: 'Snow on the roof tests every carpenter’s work, {name}—proud to say not a single house in Cinzaverde creaked this Winter!',
      },
    },
    valdir: {
      spring: {
        'pt-BR': 'Pétalas caindo em sincronia na Primavera?! Isso é teste de drones botânicos, {name}! Pegue um panfleto!',
        en: 'Petals drifting in sync during Spring?! Clearly botanical drone tests, {name}! Grab a flyer!',
      },
      summer: {
        'pt-BR': 'Esse calor de Verão é prova de que o domo da Terra Plana está precisando de ventilação, {name}!!',
        en: 'This Summer heat proves the Flat Earth dome needs better ventilation, {name}!!',
      },
      autumn: {
        'pt-BR': 'As folhas do Outono caem em espiral para hipnotizar o povo da Praça, {name} — só dentro da Igreja Evangélica estamos seguros!',
        en: 'Autumn leaves spiral downward to hypnotize folks on the Square, {name}—only inside the Evangelical Church are we safe!',
      },
      winter: {
        'pt-BR': 'Olha essa neve de Inverno, {name}! Sabia que lá na borda do mundo tem uma parede de gelo gigante guardando tudo?!',
        en: 'Look at this Winter snow, {name}! Did you know the edge of the world has a giant ice wall guarding everything?!',
      },
    },
    pastor_jonas: {
      spring: {
        'pt-BR': 'Que alegria ver a Primavera florescer na Alameda das Lanternas, {name}! Nossa família e a Igreja Evangélica celebram cada novo começo.',
        en: 'What joy seeing Spring bloom along Lantern Lane, {name}! Our family and the Evangelical Church celebrate every fresh start.',
      },
      summer: {
        'pt-BR': 'Nos fins de tarde de Verão, o Gabriel toca violão na varanda e a vizinhança inteira sorri, {name}!',
        en: 'On Summer evenings Gabriel plays guitar on our porch and the whole neighborhood smiles, {name}!',
      },
      autumn: {
        'pt-BR': 'O Outono pinta o vale de cobre e ouro, {name} — tempo de partilhar o pão e agradecer pela família.',
        en: 'Autumn paints the valley copper and gold, {name}—a season to share bread and give thanks for family.',
      },
      winter: {
        'pt-BR': 'No Inverno fazemos chocolate quente na Casa Nogueira depois do culto na Igreja Evangélica, {name}. Apareça!',
        en: 'In Winter we brew hot cocoa at the Nogueira home after Evangelical Church service, {name}. Do drop by!',
      },
    },
  };

  const specific = seasonByNpc[npcId]?.[ctx.season];
  if (specific) {
    return {
      reactive: {
        id: 'reactive',
        speakerId: npcId,
        expression: 'happy',
        text: specific,
        nextNodeId: null,
      },
    };
  }

  const fallbackBySeason: Record<SeasonId, Record<Language, string>> = {
    spring: {
      'pt-BR': 'A Primavera deixou Cinzaverde inteira mais perfumada, {name}! Que estação maravilhosa para recomeçar na fazenda.',
      en: 'Spring has made all of Cinzaverde smell wonderful, {name}! What a lovely season for fresh starts on the farm.',
    },
    summer: {
      'pt-BR': 'O brilho dourado do Verão anima toda a Praça, {name}! Não esqueça de aproveitar a brisa perto do rio e da praia.',
      en: 'The golden glow of Summer lifts the whole Square, {name}! Be sure to enjoy the breeze by the river and beach.',
    },
    autumn: {
      'pt-BR': 'As folhas douradas de Outono deixam cada esquina de Cinzaverde parecendo uma pintura, {name}!',
      en: 'Golden Autumn leaves make every corner of Cinzaverde look like a painting, {name}!',
    },
    winter: {
      'pt-BR': 'Que frio gostoso de Inverno em Cinzaverde, {name}! Nada como um prato quente depois de caminhar na neve.',
      en: 'What crisp Winter air in Cinzaverde, {name}! Nothing beats a warm meal after walking through the snow.',
    },
  };

  return {
    reactive: {
      id: 'reactive',
      speakerId: npcId,
      expression: 'happy',
      text: fallbackBySeason[ctx.season],
      nextNodeId: null,
    },
  };
}

/**
 * Bilingual post-match dialogue from Mestre Bruto Valente after the Arm-Wrestling Challenge.
 */
export function buildBrutoArmWrestleDialogue(
  won: boolean,
  playerStrength: number
): Record<string, DialogueNode> {
  if (won) {
    return {
      start: {
        id: 'start',
        speakerId: 'bruto',
        expression: 'happy',
        text: {
          'pt-BR':
            'HAHAHA! Pelos ferros de Cinzaverde, {name}! Você realmente derrubou o meu braço! Pouquíssimos neste vale chegaram à Força máxima — a partir de hoje, você carrega o título de Braço de Ferro de Cinzaverde!',
          en:
            'HAHAHA! By the iron of Cinzaverde, {name}! You truly pinned my arm! Very few in this valley ever reach maximum Strength—from today on, you hold the title of Iron Arm of Cinzaverde!',
        },
        nextNodeId: 'respect',
      },
      respect: {
        id: 'respect',
        speakerId: 'bruto',
        expression: 'happy',
        text: {
          'pt-BR':
            'Pegue seu prêmio com orgulho. Sempre que quiser uma revanche de campeões, esta mesa estará pronta para você!',
          en:
            'Take your prize with pride. Whenever you want a champions’ rematch, this table will be waiting for you!',
        },
        nextNodeId: null,
      },
    };
  }

  return {
    start: {
      id: 'start',
      speakerId: 'bruto',
      expression: 'happy',
      text: {
        'pt-BR': `Boa pegada, {name}! Sua Força atual (Nv. ${playerStrength}) já mostra garra, mas para derrubar o Mestre Bruto você precisa alcançar a Força máxima (Nv. 20) treinando firme nos aparelhos da Academia!`,
        en: `Good grip, {name}! Your current Strength (Lv. ${playerStrength}) shows real grit, but to pin Master Bruto you’ll need to reach maximum Strength (Lv. 20) by training hard on the Gym equipment!`,
      },
      nextNodeId: 'encourage',
    },
    encourage: {
      id: 'encourage',
      speakerId: 'bruto',
      expression: 'neutral',
      text: {
        'pt-BR':
          'Não desanime — cada série nos halteres, no supino e no saco de pancadas te deixa mais perto da vitória. Volte sempre para testar seus músculos!',
        en:
          'Don’t lose heart—every set on the dumbbells, bench press, and punching bag brings you closer to victory. Come back anytime to test your might!',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Bilingual invitation dialogue for Matheus Henrique Fernandes' Flag Colors Quiz.
 */
export function buildMatheusFlagQuizInviteDialogue(): Record<string, DialogueNode> {
  return {
    start: {
      id: 'start',
      speakerId: 'matheus_henrique',
      expression: 'happy',
      text: {
        'pt-BR':
          'Oi! Quer jogar o Quiz das Cores das Bandeiras? São 10 perguntas por partida! Se acertar todas (10/10), você ganha a Carta País Matheus (ou um Pirulito Colorido se já tiver ela) — e mesmo se errar alguma, terminando as 10 perguntas eu te dou um Pirulito! Pode desistir quando quiser.',
        en: "Hi! Want to play the Flag Colors Quiz? It's 10 questions per match! Score a perfect 10/10 to win Matheus's Country Card (or a Colorful Lollipop if you already own it)—and even if you miss any, finishing all 10 questions still earns you a Lollipop! You can quit anytime.",
      },
      choices: [
        {
          archetype: 'empathetic',
          text: {
            'pt-BR': 'Sim, vamos jogar!',
            en: "Yes, let's play!",
          },
          customActionId: 'open_flag_quiz',
          nextNodeId: 'accept',
        },
        {
          archetype: 'pragmatic',
          text: {
            'pt-BR': 'Agora não',
            en: 'Not now',
          },
          nextNodeId: 'decline',
        },
      ],
    },
    accept: {
      id: 'accept',
      speakerId: 'matheus_henrique',
      expression: 'happy',
      text: {
        'pt-BR': 'Ebaaa! Vou pegar meu caderno de 100 bandeiras agora mesmo!',
        en: 'Yayyy! I’ll grab my 100-flag notebook right away!',
      },
      nextNodeId: null,
    },
    decline: {
      id: 'decline',
      speakerId: 'matheus_henrique',
      expression: 'neutral',
      text: {
        'pt-BR': 'Tudo bem! Quando quiser brincar de bandeiras (10 perguntas), geografia (10 perguntas) ou Pedra, Papel e Tesoura (5 rodadas), é só falar comigo!',
        en: 'Okay! Whenever you want to play flags (10 questions), geography (10 questions), or Rock, Paper, Scissors (5 rounds), just talk to me!',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Interactive dialogue for Alistair's Iron-Signet Hatch & Storage Trunk inside `interior_barn`.
 * Respects lore from Card #001 ("A Semente da Bruma") and Card #011 ("A Carta do Sinete de Ferro").
 */
export function buildAncientBarnHatchDialogue(
  card1Unlocked: boolean,
  card11Unlocked: boolean
): Record<string, DialogueNode> {
  return {
    start: {
      id: 'start',
      speakerId: 'gideon',
      speakerNameOverride: {
        'pt-BR': 'Alçapão & Baú de Alistair',
        en: "Alistair's Hatch & Trunk",
      },
      expression: 'neutral',
      text: {
        'pt-BR':
          'Um baú reforçado repousa sobre um alçapão rúnico selado com o sinete de ferro de Alistair Vane. Fios frios de névoa esmeralda escapam pelas frestas da madeira antiga.',
        en: 'A reinforced trunk rests atop a runic floor hatch stamped with Alistair Vane’s iron signet. Cool threads of emerald mist curl gently through the weathered planks.',
      },
      choices: [
        {
          archetype: 'pragmatic',
          text: {
            'pt-BR': 'Abrir Baú de Armazenamento da Fazenda',
            en: 'Open Farm Storage Chest',
          },
          customActionId: 'open_barn_chest',
          nextNodeId: 'opened_chest',
        },
        {
          archetype: 'empathetic',
          text: {
            'pt-BR': 'Inspecionar o Sinete de Ferro e as runas',
            en: 'Inspect the Iron Signet & runes',
          },
          nextNodeId: 'lore',
        },
        {
          archetype: 'sarcastic',
          text: {
            'pt-BR': 'Deixar selado por enquanto',
            en: 'Leave it sealed for now',
          },
          nextNodeId: 'close',
        },
      ],
    },
    opened_chest: {
      id: 'opened_chest',
      speakerId: 'gideon',
      speakerNameOverride: {
        'pt-BR': 'Alçapão & Baú de Alistair',
        en: "Alistair's Hatch & Trunk",
      },
      expression: 'happy',
      text: {
        'pt-BR': 'As dobradiças rangem suavemente — o baú do celeiro compartilha o mesmo inventário seguro da sua casa.',
        en: 'The hinges creak softly—the barn trunk connects directly to your farmhouse storage chest.',
      },
      nextNodeId: null,
    },
    lore: {
      id: 'lore',
      speakerId: 'gideon',
      speakerNameOverride: {
        'pt-BR': 'Inscrição de Alistair Vane',
        en: "Alistair Vane's Inscription",
      },
      expression: 'neutral',
      text: {
        'pt-BR': card11Unlocked
          ? 'Você reconhece a marca da Carta #011 (O Sinete de Ferro): estes túneis selados outrora ligavam o celeiro de Alistair às galerias do Andar 5 das Catacumbas Municipais.'
          : card1Unlocked
          ? 'Nas vigas acima do alçapão lê-se: "A primeira semente germinou sem sol na fresta deste celeiro. O túnel abaixo foi selado em ferro frio rumo ao Andar 5 das Catacumbas."'
          : 'Uma placa gasta avisa: "Aqui germinou a primeira Semente da Bruma, sem luz solar. Sob estas tábuas jazem os túneis selados em ferro frio rumo às galerias da cidade."',
        en: card11Unlocked
          ? 'You recognize the crest from Card #011 (The Iron Signet): these sealed shafts once connected Alistair’s barn straight to Floor 5 of the Municipal Catacombs.'
          : card1Unlocked
          ? 'Carved into the beam above: "The first seed sprouted without sunlight beside this threshold. The shaft beneath was sealed in cold iron toward Floor 5 of the Catacombs."'
          : 'A weathered plaque reads: "Here sprouted the first Mist Seed, untouched by sunlight. Beneath these boards lie iron-sealed shafts once linking the farm to town vaults."',
      },
      nextNodeId: null,
    },
    close: {
      id: 'close',
      speakerId: 'gideon',
      speakerNameOverride: {
        'pt-BR': 'Celeiro Antigo',
        en: 'Ancient Barn',
      },
      expression: 'neutral',
      text: {
        'pt-BR': 'A névoa esmeralda continua pulsando calma e silenciosa sob as tábuas.',
        en: 'The emerald mist keeps pulsing calmly and quietly beneath the floorboards.',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Interactive dialogue for the Emerald-Mist Seed & Compost Bench inside `interior_barn`.
 */
export function buildAncientBarnMistBenchDialogue(
  claimedToday: boolean
): Record<string, DialogueNode> {
  return {
    start: {
      id: 'start',
      speakerId: 'gideon',
      speakerNameOverride: {
        'pt-BR': 'Bancada de Sementes & Composteira da Bruma',
        en: 'Mist-Seed & Compost Bench',
      },
      expression: 'neutral',
      text: {
        'pt-BR': claimedToday
          ? 'Os frascos de vidro guardam anotações de Alistair sobre germinação na névoa esmeralda. Você já colheu o composto fértil condensado hoje — volte amanhã!'
          : 'Sacos de grãos e frascos condensam a névoa esmeralda do celeiro em composto rico e sementes preservadas por Alistair. Há uma porção pronta para recolher hoje!',
        en: claimedToday
          ? 'Glass jars hold Alistair’s notes on emerald-mist germination. You already gathered today’s condensed mist compost—check back tomorrow!'
          : 'Grain sacks and glass vials condense the barn’s emerald mist into fertile compost and heirloom seeds kept by Alistair. A fresh batch is ready to gather today!',
      },
      choices: claimedToday
        ? [
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'Ler as notas de Alistair sobre a Bruma',
                en: "Read Alistair's notes on the Mist",
              },
              nextNodeId: 'notes',
            },
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'Fechar',
                en: 'Close',
              },
              nextNodeId: 'close',
            },
          ]
        : [
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'Recolher composto da bruma e sementes (+XP)',
                en: 'Gather mist compost & seeds (+XP)',
              },
              customActionId: 'claim_barn_mist_compost',
              nextNodeId: 'claimed',
            },
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'Ler as notas de Alistair sobre a Bruma',
                en: "Read Alistair's notes on the Mist",
              },
              nextNodeId: 'notes',
            },
          ],
    },
    claimed: {
      id: 'claimed',
      speakerId: 'gideon',
      speakerNameOverride: {
        'pt-BR': 'Bancada da Bruma',
        en: 'Mist Bench',
      },
      expression: 'happy',
      text: {
        'pt-BR': 'Você recolhe sementes preservadas na névoa esmeralda e sente o aroma fresco de terra fértil!',
        en: 'You collect mist-preserved seeds and breathe in the crisp scent of fertile emerald-touched earth!',
      },
      nextNodeId: null,
    },
    notes: {
      id: 'notes',
      speakerId: 'gideon',
      speakerNameOverride: {
        'pt-BR': 'Caderno de Alistair',
        en: "Alistair's Notebook",
      },
      expression: 'neutral',
      text: {
        'pt-BR':
          '"Dia 14: Enquanto a bruma esmeralda respirar pelas frestas do celeiro, a terra de Raiz-Funda jamais morrerá. Misture fibras, cinza de lampião e paciência."',
        en: '"Day 14: So long as emerald mist breathes through this barn’s seams, Deep-Root soil will never wither. Blend fiber, lantern ash, and patience."',
      },
      nextNodeId: null,
    },
    close: {
      id: 'close',
      speakerId: 'gideon',
      speakerNameOverride: {
        'pt-BR': 'Bancada da Bruma',
        en: 'Mist Bench',
      },
      expression: 'neutral',
      text: {
        'pt-BR': 'Os frascos brilham suavemente em verde-esmeralda na penumbra do celeiro.',
        en: 'The vials glimmer softly in emerald green inside the quiet barn.',
      },
      nextNodeId: null,
    },
  };
}

/**
 * Deterministic daily persona-swap check for identical twins Beatriz Goldneedle & Mônica Vasconcelos.
 * Requires zero save-file schema changes (safe fallback if season is omitted).
 * Swaps on odd deterministic day hashes (including Day 1 Spring so players can discover it early!).
 */
export function isTwinsPersonaSwappedToday(day: number, season?: SeasonId): boolean {
  const safeDay = Number.isFinite(day) ? Math.max(1, Math.floor(day)) : 1;
  const seasonSeed =
    season === 'summer' ? 1 : season === 'autumn' ? 2 : season === 'winter' ? 3 : 0;
  return (safeDay + seasonSeed * 3) % 2 === 1;
}

/**
 * Bilingual persona-swap dialogue for Beatriz Agulha-Dourada & Mônica Vasconcelos.
 * - On swap days, Beatriz mimics Mônica (antiques, porcelain, refined sarcasm) until caught or spoken to again,
 *   while Mônica mimics Beatriz (fabrics, stitching, patterns).
 * - Tailor Shop access is ALWAYS preserved (via both the NPC menu and an inline dialogue choice).
 */
export function buildTwinsPersonaSwapDialogue(
  npcId: 'beatriz' | 'monica_vasconcelos',
  alreadyRevealedToday: boolean,
  autoRevealOnRepeat: boolean,
  isTailorShop: boolean
): Record<string, DialogueNode> {
  if (npcId === 'beatriz') {
    if (alreadyRevealedToday) {
      return {
        start: {
          id: 'start',
          speakerId: 'beatriz',
          expression: 'happy',
          text: {
            'pt-BR':
              'Hahaha, você ainda está rindo da nossa troca de casacos, {name}? A Mônica jurou que ninguém ia notar o tom roxo! Pode ficar à vontade — a Alfaiataria funciona a todo vapor!',
            en: 'Hahaha, still smiling about our coat swap, {name}? Mônica swore nobody would spot the plum tint! Make yourself at home—the Tailor Shop is running at full steam!',
          },
          choices: isTailorShop
            ? [
                {
                  archetype: 'pragmatic',
                  text: {
                    'pt-BR': 'Quero ver as roupas da Alfaiataria!',
                    en: 'Let me browse the Tailor Shop!',
                  },
                  customActionId: 'open_tailor_shop_from_dialogue',
                  nextNodeId: 'shop_open',
                },
                {
                  archetype: 'empathetic',
                  text: {
                    'pt-BR': 'Vocês duas são impagáveis!',
                    en: 'You two are priceless!',
                  },
                  nextNodeId: 'warm_close',
                },
              ]
            : undefined,
          nextNodeId: isTailorShop ? undefined : null,
        },
        shop_open: {
          id: 'shop_open',
          speakerId: 'beatriz',
          expression: 'happy',
          text: {
            'pt-BR': 'É pra já, {name}! Deixe-me abrir o catálogo de trajes da Alfaiataria!',
            en: 'Right away, {name}! Let me open the Tailor Shop catalog for you!',
          },
          nextNodeId: null,
        },
        warm_close: {
          id: 'warm_close',
          speakerId: 'beatriz',
          expression: 'happy',
          text: {
            'pt-BR': 'Prometemos inventar um disfarce ainda melhor na próxima vez, {name}!',
            en: 'We promise to invent an even trickier disguise next time, {name}!',
          },
          nextNodeId: null,
        },
      };
    }

    if (autoRevealOnRepeat) {
      return {
        start: {
          id: 'start',
          speakerId: 'beatriz',
          expression: 'happy',
          text: {
            'pt-BR':
              'Pffft— HAHAHAHA!! Está bem, está bem, {name}, não aguento mais segurar o riso! Você me pegou — hoje eu e minha irmã gêmea Mônica trocamos de casaco e de papel só pra ver quanto tempo você levava pra notar!',
            en: 'Pffft— HAHAHAHA!! Alright, alright, {name}, I can’t keep a straight face anymore! You caught us—my identical twin Mônica and I swapped coats and personas today just to see how fast you’d notice!',
          },
          choices: [
            {
              archetype: 'empathetic',
              text: {
                'pt-BR': 'Eu sabia que o casaco roxo era pista!',
                en: 'I knew the plum coat was a clue!',
              },
              customActionId: 'reveal_twins_prank:beatriz',
              affinityDelta: { npcId: 'beatriz', amount: 10 },
              nextNodeId: 'confess_end',
            },
            {
              archetype: 'pragmatic',
              text: {
                'pt-BR': 'Muito engraçado! Agora posso ver a Alfaiataria?',
                en: 'Very funny! Now may I browse the Tailor Shop?',
              },
              customActionId: 'reveal_and_open_tailor',
              affinityDelta: { npcId: 'beatriz', amount: 8 },
              nextNodeId: 'shop_open',
            },
          ],
        },
        confess_end: {
          id: 'confess_end',
          speakerId: 'beatriz',
          expression: 'happy',
          text: {
            'pt-BR':
              'Olhos de águia, {name}! Se passar pela Praça, dê uma espiada na Mônica tentando dar dicas de costura — e pode comprar na Alfaiataria normalmente, viu?',
            en: 'Eagle eyes, {name}! If you pass Clock Square, go watch Mônica try giving sewing tips—and don’t worry, the Tailor Shop counter works normally as ever!',
          },
          nextNodeId: null,
        },
        shop_open: {
          id: 'shop_open',
          speakerId: 'beatriz',
          expression: 'happy',
          text: {
            'pt-BR': 'Com todo prazer, {name}! Brincadeiras à parte, minhas agulhas nunca falham!',
            en: 'With pleasure, {name}! Pranks aside, my golden needles never miss a stitch!',
          },
          nextNodeId: null,
        },
      };
    }

    // First encounter on a swap day: Beatriz acts like Mônica (antiques, relics, refined sarcasm)
    return {
      start: {
        id: 'start',
        speakerId: 'beatriz',
        expression: 'sarcastic',
        text: {
          'pt-BR':
            'Oh, olá, {name}... Que poeira fascinantemente vitoriana nesta barra de casaco! Eu estava justamente catalogando estas relíquias... quer dizer, estes tecidos raros do século XIX para o Museu— digo, para a vitrine!',
          en: 'Oh, hello, {name}... What fascinatingly Victorian dust on your hem! I was just cataloging these antiques—ahem, these rare nineteenth-century fabrics for the Museum—I mean, the shop window!',
        },
        choices: [
          {
            archetype: 'sarcastic',
            text: {
              'pt-BR': 'Espera... você é a Mônica?!',
              en: 'Wait... are you Mônica?!',
            },
            customActionId: 'reveal_twins_prank:beatriz',
            affinityDelta: { npcId: 'beatriz', amount: 12 },
            nextNodeId: 'caught',
          },
          {
            archetype: 'empathetic',
            text: {
              'pt-BR': 'Adoro seu entusiasmo por antiguidades hoje, "Beatriz"!',
              en: 'Love your enthusiasm for antiques today, "Beatriz"!',
            },
            affinityDelta: { npcId: 'beatriz', amount: 6 },
            nextNodeId: 'play_along',
          },
          {
            archetype: 'pragmatic',
            text: {
              'pt-BR': 'Só vim dar uma olhada nas roupas da Alfaiataria.',
              en: 'I just came to browse the Tailor Shop.',
            },
            customActionId: 'open_tailor_shop_from_dialogue',
            nextNodeId: 'open_shop',
          },
        ],
      },
      caught: {
        id: 'caught',
        speakerId: 'beatriz',
        expression: 'happy',
        text: {
          'pt-BR':
            'HAHAHA!! Droga, perdi a aposta pra minha irmã! Sim, {name} — Beatriz e Mônica somos gêmeas idênticas e hoje trocamos de casaco (até o roxo!) e de personalidade só pra te confundir. A Alfaiataria continua funcionando normalmente!',
          en: 'HAHAHA!! Drat, I owe my sister a pastry! Yes, {name}—Beatriz and Mônica are identical twins, and today we swapped coats (even the plum one!) and personas just to tease you. The Tailor Shop is still wide open as always!',
        },
        nextNodeId: null,
      },
      play_along: {
        id: 'play_along',
        speakerId: 'beatriz',
        expression: 'happy',
        text: {
          'pt-BR':
            'Hmph, que observação refinadíssima... *abafa uma risadinha* Se alguém perguntar por uma porcelana perdida — ou por um sobretudo sob medida —, pode falar comigo outra vez, {name}!',
          en: 'Hmph, what a remarkably refined observation... *stifles a giggle* Should you need vintage porcelain—or a tailored overcoat—just speak to me again, {name}!',
        },
        nextNodeId: null,
      },
      open_shop: {
        id: 'open_shop',
        speakerId: 'beatriz',
        expression: 'neutral',
        text: {
          'pt-BR':
            'Claro, claro! Uma colecionadora— digo, uma Mestra Alfaiate jamais deixa um cliente esperando! Veja só as peças de hoje, {name}!',
          en: 'Of course, of course! An antiques collector—ahem, a Master Tailor never keeps a patron waiting! Have a look at today’s garments, {name}!',
        },
        nextNodeId: null,
      },
    };
  }

  // ===== MÔNICA VASCONCELOS (acting like Beatriz on swap days!) =====
  if (alreadyRevealedToday) {
    return {
      start: {
        id: 'start',
        speakerId: 'monica_vasconcelos',
        expression: 'happy',
        text: {
          'pt-BR':
            'Hahaha, você desmascarou as gêmeas mais travessas de Cinzaverde, {name}! Até o Vitor se confunde quando eu e a Beatriz trocamos de casaco!',
          en: 'Hahaha, you unmasked Cinzaverde’s most mischievous twins, {name}! Even Vitor gets mixed up whenever Beatriz and I swap coats!',
        },
        nextNodeId: null,
      },
    };
  }

  if (autoRevealOnRepeat) {
    return {
      start: {
        id: 'start',
        speakerId: 'monica_vasconcelos',
        expression: 'happy',
        text: {
          'pt-BR':
            'Hahaha, tá bom, {name}, você venceu! Eu sou a Mônica imitando a minha gêmea Beatriz — não consegui fingir que entendo de alinhavo por mais um segundo! Dá um pulo na Alfaiataria pra ver ela fingindo ser eu!',
          en: 'Hahaha, alright, {name}, you win! It’s Mônica imitating my twin Beatriz—I couldn’t pretend to understand basting stitches for one more second! Drop by the Tailor Shop to watch her pretend to be me!',
        },
        choices: [
          {
            archetype: 'empathetic',
            text: {
              'pt-BR': 'Vocês duas me pegaram direitinho!',
              en: 'You two almost had me fooled!',
            },
            customActionId: 'reveal_twins_prank:monica_vasconcelos',
            affinityDelta: { npcId: 'monica_vasconcelos', amount: 10 },
            nextNodeId: 'confess_end',
          },
        ],
      },
      confess_end: {
        id: 'confess_end',
        speakerId: 'monica_vasconcelos',
        expression: 'happy',
        text: {
          'pt-BR': 'É a nossa tradição secreta de irmãs gêmeas! Obrigada por entrar na brincadeira, {name}!',
          en: 'It’s our secret twin-sister tradition! Thanks for playing along, {name}!',
        },
        nextNodeId: null,
      },
    };
  }

  // First encounter with Mônica on a swap day: mimics Beatriz (fabrics, seams, patterns, golden needle)
  return {
    start: {
      id: 'start',
      speakerId: 'monica_vasconcelos',
      expression: 'happy',
      text: {
        'pt-BR':
          'Que caimento divino nessa sua lapela, {name}! Deixe-me ver essa costura... hmmm, um ponto de agulha dourada deixaria esse molde impecável! ...Opa, quer dizer, bela relíquia de fazenda!',
        en: 'What divine drape on your lapel, {name}! Let me check that seam... hmmm, a golden-needle stitch would make this pattern flawless! ...Oops, I mean—lovely farm heirloom!',
      },
      choices: [
        {
          archetype: 'sarcastic',
          text: {
            'pt-BR': 'Espera... você é a Beatriz?!',
            en: 'Wait... are you Beatriz?!',
          },
          customActionId: 'reveal_twins_prank:monica_vasconcelos',
          affinityDelta: { npcId: 'monica_vasconcelos', amount: 12 },
          nextNodeId: 'caught',
        },
        {
          archetype: 'empathetic',
          text: {
            'pt-BR': 'Ótimas dicas de costura hoje, "Mônica"!',
            en: 'Wonderful tailoring tips today, "Mônica"!',
          },
          affinityDelta: { npcId: 'monica_vasconcelos', amount: 6 },
          nextNodeId: 'play_along',
        },
      ],
    },
    caught: {
      id: 'caught',
      speakerId: 'monica_vasconcelos',
      expression: 'happy',
      text: {
        'pt-BR':
          'HAHAHA!! Olha esse olhar afiado, {name}! Sim, eu e a Beatriz somos irmãs gêmeas idênticas e hoje resolvemos trocar de casaco e de papel pela vila! Se for à Alfaiataria, vai ouvir ela bancando a colecionadora de antiguidades!',
        en: 'HAHAHA!! Look at those sharp eyes, {name}! Yes, Beatriz and I are identical twins, and today we decided to trade coats and roles around town! Visit the Tailor Shop and you’ll catch her playing antiques collector!',
      },
      nextNodeId: null,
    },
    play_along: {
      id: 'play_along',
      speakerId: 'monica_vasconcelos',
      expression: 'happy',
      text: {
        'pt-BR':
          '*segura o riso com a mão na boca* Pois é, tecidos— digo, porcelanas exigem corte preciso! Fale comigo de novo se ainda estiver desconfiando de algo, {name}!',
        en: '*hides a giggle behind her hand* Indeed, fabrics—I mean, porcelain requires precise tailoring! Talk to me again if you still suspect anything, {name}!',
      },
      nextNodeId: null,
    },
  };
}

