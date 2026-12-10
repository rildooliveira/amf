import { AssetKey } from './assetManager';
import type { GenderId } from './characterCreator';
import { Language } from './game/config';
import { ITEM_CATALOG, ItemId } from './game/farming';
import { formatDialogue, PlayerIdentityContext } from './pronouns';
import { GiftReactionTier, NPC_CATALOG, NpcId, ReputationKind } from './relationships';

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
  onReward: (reward: DialogueReward) => void;
  onScriptComplete: (scriptId: string) => void;
  onTypeBlip?: () => void;
}

export function getPortraitAssetKey(
  speakerId: NpcId,
  _expression: PortraitExpression
): AssetKey | null {
  switch (speakerId) {
    case 'gideon':
      return 'gideonNeutral';
    case 'bartolomeu':
      return 'bartolomeuNeutral';
    case 'clara':
      return 'claraNeutral';
    case 'helena':
      return 'helenaNeutral';
    case 'silas':
      return 'silasNeutral';
    case 'livia':
      return 'liviaNeutral';
    case 'camila':
      return 'camilaNeutral';
    case 'mateus':
      return 'mateusNeutral';
    case 'tenorio':
      return 'tenorioNeutral';
    case 'maria_helena':
      return 'mariaHelenaNeutral';
    case 'bruto':
      return 'brutoNeutral';
    case 'lucas':
      return 'lucasNeutral';
    case 'rafael':
      return 'rafaelNeutral';
    case 'beatriz':
      return 'beatrizNeutral';
    case 'sofia':
      return 'sofiaNeutral';
    case 'arthur':
      return 'brunoNeutral';
    case 'valentin':
      return 'valentinNeutral';
    case 'samira':
      return 'samiraNeutral';
    case 'henrique':
      return 'henriqueNeutral';
    case 'joselia':
      return 'joseliaNeutral';
    case 'bento':
      return 'bentoNeutral';
    case 'vespera':
      return 'vesperaNeutral';
    default:
      return null;
  }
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
            'pt-BR': 'Prazer, Gideão. {Thanks} por cuidar de tudo sozinho até agora.',
            en: 'Pleasure, Gideon. Thank you for looking after everything on your own.',
          },
          affinityDelta: { npcId: 'gideon', amount: 15 },
          reputationDelta: { kind: 'benefactor', amount: 5 },
          nextNodeId: 'emp_1',
        },
        {
          archetype: 'pragmatic',
          text: {
            'pt-BR': 'Sem conversa fiada. Qual o estado das contas e das ferramentas?',
            en: "Skip the small talk. What's the state of the accounts and the tools?",
          },
          affinityDelta: { npcId: 'gideon', amount: 15 },
          reputationDelta: { kind: 'tycoon', amount: 5 },
          nextNodeId: 'prag_1',
        },
        {
          archetype: 'sarcastic',
          text: {
            'pt-BR': 'Bela recepção. Só faltou uma banda fúnebre para combinar com a lama.',
            en: "Lovely welcome. All that's missing is a funeral band to match the mud.",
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
              'A névoa engrossou e já passou das oito... Olhe só aquele brilho esmeralda vazando do Celeiro Antigo. Se for bisbilhotar atrás dele, leve sua lanterna bem acesa.',
            en: 'The mist has thickened past eight... Look at that eerie emerald glow leaking from the Ancient Barn. If you go poking around behind it, keep your lantern bright.',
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
  if (npcId === 'clara') {
    if (tier === 'love') {
      return {
        gift: {
          id: 'gift',
          speakerId: 'clara',
          expression: 'happy',
          text: {
            'pt-BR':
              'Ah, meu coração, {dear} {name}!! Você trouxe um Pão de Infusão da minha própria receita para compartilharmos?! Que gesto mais bonito — nunca vou esquecer!',
            en: 'Oh, bless my heart, {dear} {name}!! You brought a loaf of my own Herbal Bread for us to share?! What a deeply thoughtful gesture—I will treasure this!',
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
              'Por todos os selos do arquivo, {commissioner} {name} — um Morango de Muro perfeitamente maduro!! Você descobriu minha maior fraqueza! Esplêndido!',
            en: 'By all the archival seals, {commissioner} {name}—a perfectly ripe Wall-Strawberry!! You have uncovered my greatest weakness! Splendid!',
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

  if (
    npcId === 'helena' ||
    npcId === 'silas' ||
    npcId === 'livia' ||
    npcId === 'camila' ||
    npcId === 'mateus' ||
    npcId === 'lucas' ||
    npcId === 'rafael' ||
    npcId === 'beatriz' ||
    npcId === 'sofia' ||
    npcId === 'arthur' ||
    npcId === 'tenorio' ||
    npcId === 'maria_helena' ||
    npcId === 'bruto'
  ) {
    if (tier === 'love') {
      const loveLines: Partial<Record<NpcId, Record<Language, string>>> = {
        helena: {
          'pt-BR':
            'Caramba... Você lembrou exatamente do que eu mais adoro! Até a brasa da forja parece mais doce hoje. Obrigada de verdade!',
          en: 'Whoa... You remembered my absolute favorite! Even the forge embers feel sweeter today. Thank you so much!',
        },
        silas: {
          'pt-BR':
            'Fascinante!! Um exemplar botânico impecável de Raiz-Funda! Meu caderno de alquimia — e meu coração — agradecem imensamente.',
          en: 'Fascinating!! A flawless botanical specimen from Deep-Root! My alchemy journal—and my heart—thank you deeply.',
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
            'Oh, {dear} {name}! Meu preferido! Vou preparar um chá especial aqui no adro da capela e rezar pela sua colheita!',
          en: 'Oh, {dear} {name}! My absolute favorite! I will brew a special tea by the chapel yard and pray for your harvest!',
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
            'Nossa, {name}, você lembrou de mim com algo tão especial?! Meu coração até acelerou — olha que eu sei medir batimento, hein! Obrigada de verdade!',
          en: 'Oh my goodness, {name}, you brought me something this special?! My pulse actually raced — and trust me, as a nurse I know! Thank you so much!',
        },
      };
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
          text: {
            'pt-BR':
              'Que presente ótimo, {name}! Dá para ver o capricho da Fazenda Raiz-Funda nisso aqui. Valeu demais pela lembrança!',
            en: 'What a lovely gift, {name}! You can truly tell the care of Deep-Root Farm in this. Thank you so much for thinking of me!',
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
        text: {
          'pt-BR':
            'Ei, {name}, obrigado pelo presente! Sempre fico feliz quando você passa por aqui para conversar.',
          en: 'Hey, {name}, thank you for the gift! I am always glad when you stop by to talk.',
        },
        nextNodeId: null,
      },
    };
  }

  // Gideon
  if (tier === 'like') {
    return {
      gift: {
        id: 'gift',
        speakerId: 'gideon',
        expression: 'happy',
        text: {
          'pt-BR':
            'Um Nabo da Bruma recém-arrancado da terra de Raiz-Funda! Eu não como, mas o cheiro de raiz úmida me traz boas memórias de Alistair. Obrigado, {rookie}.',
          en: "A freshly pulled Mist-Turnip from Deep-Root soil! I don't eat, yet the scent of damp roots brings back fond memories of Alistair. Much obliged, {rookie}.",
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
            'Oi, {name}! Sou a Enfermeira Josélia. Eu e meu colega Dr. Matheus mantemos a Clínica de Cinzaverde sempre pronta — somos grandes amigos de plantão, mas prefiro mil vezes ver você por aqui só para tomar um chá!',
          en: 'Hi, {name}! I am Nurse Josélia. My colleague Dr. Matheus and I keep Cinzaverde Clinic ready at all hours — we are great work friends, though I much prefer seeing you drop by just for tea!',
        },
      },
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Promete para mim que vai dormir antes da meia-noite, {name}? Se trabalhar até desmaiar, vou ter que te puxar a orelha... e cuidar de você com todo carinho!',
          en: 'Promise me you will get to bed before midnight, {name}? If you work until you faint, I will have to scold you... while taking very good care of you!',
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
    ],
    maria_helena: [
      {
        expression: 'happy',
        text: {
          'pt-BR':
            'Ora, que alegria te ver no adro, {dear} {name}! Sou a Beata Maria Helena. Cuido dos lírios da capela e sei de quase todos os segredos que o vento conta em Cinzaverde!',
          en: 'Oh, what a joy seeing you in the churchyard, {dear} {name}! I’m Devout Maria Helena. I tend the chapel lilies and hear almost every secret carried on Cinzaverde’s wind!',
        },
      },
      {
        expression: 'neutral',
        text: {
          'pt-BR':
            'Se quiser ajudar nos cuidados da paróquia ou ouvir uma pista sobre as 12 Cartas que ainda faltam no seu álbum, {dear}, basta me pedir!',
          en: 'If you’d like to help with parish chores or hear a hint about the 12 Cards still missing from your album, {dear}, just ask me!',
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

export function buildMarcosBark(barkCounter: number): Record<string, DialogueNode> {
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
 * Scene 03 — "O Segredo sob o Celeiro Antigo" / "The Secret Beneath the Ancient Barn"
 * Triggered when inspecting the glowing hatch at the Ancient Barn door.
 * Gideon reveals the Municipal Catacombs and equips the player with Iron Pickaxe + Rusty Sword.
 */
export function buildBarnScene03Nodes(): Record<string, DialogueNode> {
  return {
    barn3_1: {
      id: 'barn3_1',
      speakerId: 'gideon',
      expression: 'dark',
      text: {
        'pt-BR':
          'Espere aí, {heir} {name}... Eu sabia que um dia você notaria o brilho esmeralda vazando por baixo das tábuas do Celeiro Antigo.',
        en: 'Hold on there, {heir} {name}... I knew one day you would notice that emerald glow leaking from beneath the Ancient Barn floorboards.',
      },
      nextNodeId: 'barn3_2',
    },
    barn3_2: {
      id: 'barn3_2',
      speakerId: 'gideon',
      expression: 'worried',
      text: {
        'pt-BR':
          'Esse alçapão de pedra leva às Catacumbas Municipais — as antigas minas seladas por Alistair e pela Prefeitura quando a Bruma subiu das profundezas.',
        en: 'That stone hatch descends into the Municipal Catacombs—the old mines sealed off by Alistair and Town Hall when the Mist rose from below.',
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
          'Lá embaixo há minérios raros de Cobre, Ferro, Ouro e Cristal Esmeralda... além das últimas Cartas seladas nos andares 5 e 10. Tome a Picareta de Ferro de Alistair, {name}.',
        en: "Down there lie rare Copper, Iron, Gold, and Emerald Crystals... along with the final sealed Cards on Floors 5 and 10. Take Alistair's Iron Pickaxe, {name}.",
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
          'E leve esta Espada Enferrujada também, {rookie}. Slimes da Névoa, Morcegos das Catacumbas e até Esqueletos Burocratas ainda patrulham os túneis. Leve comida para curar sua Vida — o elevador destrava nos andares 5 e 10!',
        en: 'And take this Rusty Sword too, {rookie}. Mist Slimes, Catacomb Bats, and even Bureaucrat Skeletons still patrol the tunnels. Pack food to restore your Health—the mine elevator unlocks at Floors 5 and 10!',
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
    : 'Todas as 12 Cartas de Alistair foram reunidas! O Pacto da Raiz-Funda brilha em plenitude sobre Cinzaverde.';
  const hintEn = nextHint
    ? `An inscription whispered in stone hints at your next missing Card: "${nextHint.en}"`
    : 'All 12 of Alistair’s Cards have been reunited! The Deep-Root Pact shines in full glory over Cinzaverde.';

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
        'pt-BR': `"Aqui repousa Alistair Vane, Guardião da Bruma e Fundador da Fazenda Raiz-Funda. A {poss} {heir} {name}: a terra jamais esquece quem cuida de suas raízes." (${unlockedCount}/12 Cartas descobertas)`,
        en: `"Here rests Alistair Vane, Warden of the Mist and Founder of Deep-Root Farm. To {poss} {heir} {name}: the soil never forgets those who tend its roots." (${unlockedCount}/12 Cards discovered)`,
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
        'Saudações, {name}. Sou o Dr. Matheus. Vim estudar os efeitos da Bruma na saúde dos moradores aqui na Clínica — trabalho em parceria estritamente profissional com a Enfermeira Josélia.',
      en: 'Greetings, {name}. I am Dr. Matheus. I came to study how the Mist affects villagers here at the Clinic — Nurse Josélia and I share a strictly professional partnership.',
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

export function buildClinicFaintWakeDialogue(
  attendant: 'henrique' | 'joselia',
  feePaid: number
): Record<string, DialogueNode> {
  if (attendant === 'joselia') {
    return {
      wake_1: {
        id: 'wake_1',
        speakerId: 'joselia',
        expression: 'neutral',
        text: {
          'pt-BR':
            'Ufa, você finalmente acordou, {name}! Encontramos você desmaiado de cansaço quando o relógio bateu 00:00 e trouxemos correndo para a Clínica Médica.',
          en: 'Phew, you are finally awake, {name}! We found you collapsed from exhaustion right when the clock struck 00:00 and hurried you to the Medical Clinic.',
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
              ? `Cuidamos do seu repouso até as 06:00 (60% de energia recuperada) e cobramos apenas a taxa médica simbólica de ${feePaid} ouros. Promete dormir na sua cama hoje à noite, {name}?`
              : 'Cuidamos do seu repouso até as 06:00 (60% de energia recuperada) e hoje não cobramos nada pelo atendimento. Promete dormir na sua cama hoje à noite, {name}?',
          en:
            feePaid > 0
              ? `We cared for you until 06:00 (60% energy restored) and charged a modest medical fee of ${feePaid} gold. Promise me you will sleep in your bed tonight, {name}?`
              : 'We cared for you until 06:00 (60% energy restored) and waived the clinic fee today. Promise me you will sleep in your bed tonight, {name}?',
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
        'pt-BR':
          'Bom dia, {name}... que susto nos deu ontem à meia-noite! Você desmaiou de exaustão em pleno vale e trouxemos você para um dos leitos da Clínica.',
        en: 'Good morning, {name}... you gave us quite a scare at midnight! You collapsed from exhaustion out in the valley, so we brought you to a bed here at the Clinic.',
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
            ? `Já são 06:00 e você recuperou 60% da sua energia. A taxa de atendimento médico ficou em ${feePaid} ouros. Descanse melhor esta noite e leve um Tônico se precisar!`
            : 'Já são 06:00 e você recuperou 60% da sua energia. Hoje dispensamos a taxa médica para que possa se reerguer. Cuide bem da sua saúde!',
        en:
          feePaid > 0
            ? `It is 06:00 now and you have recovered 60% of your energy. The medical care fee came to ${feePaid} gold. Get proper rest tonight and pick up a Tonic if needed!`
            : 'It is 06:00 now and you have recovered 60% of your energy. We waived the medical fee today so you can get back on your feet. Please take care of your health!',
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
          'pt-BR': 'Oi, {name}! Sempre fico feliz quando você passa pela Clínica só para conversar — e não porque desmaiou trabalhando até tarde!',
          en: 'Hi, {name}! I am always happy when you stop by the Clinic just to chat—and not because you collapsed working late!',
        },
      ],
    },
    2: {
      stage: 2,
      title: { 'pt-BR': 'Cap. II — Caderno de Chás', en: 'Ch. II — Tea Notebook' },
      lines: [
        {
          'pt-BR': 'Posso te confessar algo, {name}? Vim para Cinzaverde porque nos hospitais da capital ninguém tinha tempo de saber o nome de quem cuidava. Aqui eu sei até a flor favorita de cada morador!',
          en: 'Can I confess something, {name}? I moved to Cinzaverde because in capital hospitals nobody had time to learn their patients’ names. Here I even know everyone’s favorite flower!',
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
      title: { 'pt-BR': 'Cap. III — Coração Acelerado', en: 'Ch. III — Racing Heart' },
      lines: [
        {
          'pt-BR': 'Engraçado... eu sei medir o pulso de todo mundo em Cinzaverde, mas quando você sorri na porta da Clínica o meu próprio coração perde o compasso, {name}.',
          en: 'Funny... I can take anyone’s pulse in Cinzaverde, yet whenever you smile at the Clinic door my own heart skips a beat, {name}.',
        },
        {
          'pt-BR': 'Leve este Tônico Energético especial — quero você sempre forte e inteiro!',
          en: 'Take this special Energy Tonic—I always want you healthy and strong!',
        },
      ],
      reward: { itemId: 'tonic_energy_clinic', quantity: 1 },
    },
    4: {
      stage: 4,
      title: { 'pt-BR': 'Cap. IV — O Melhor Remédio', en: 'Ch. IV — The Best Remedy' },
      lines: [
        {
          'pt-BR': 'Você transformou não só a Fazenda Raiz-Funda, {name}, mas a minha vida inteira desde o dia em que chegou. Se quiser construir um futuro comigo, eu já sei a minha resposta!',
          en: 'You transformed not only Deep-Root Farm, {name}, but my whole life since the day you arrived. If you ever want to build a future together, I already know my answer!',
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
  tier: 'love' | 'like' | 'neutral'
): Record<string, DialogueNode> {
  const itemDef = ITEM_CATALOG[itemId];
  const itemPt = itemDef?.names['pt-BR'] ?? itemId;
  const itemEn = itemDef?.names.en ?? itemId;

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

