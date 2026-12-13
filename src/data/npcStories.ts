import type { Language } from '../game/config';
import type { ItemId } from '../game/farming';
import type { NpcId } from '../relationships';

export interface NpcStoryChapterDef {
  stage: 1 | 2 | 3 | 4;
  minHearts: number;
  minDay: number;
  title: Record<Language, string>;
  body: Record<Language, string>;
  connectionTag?: Record<Language, string>;
}

export interface NpcSecretQuestDef {
  id: string;
  npcId: NpcId;
  minHearts: 2 | 4 | 6;
  title: Record<Language, string>;
  description: Record<Language, string>;
  requiredItemId?: ItemId;
  requiredQty?: number;
  rewardGold: number;
  rewardSeals?: number;
  rewardItemId?: ItemId;
  rewardItemQty?: number;
  completionNote: Record<Language, string>;
}

export interface NpcNarrativeRecord {
  npcId: NpcId;
  secretFavorites: readonly ItemId[];
  chapters: readonly NpcStoryChapterDef[];
  secretQuests: readonly NpcSecretQuestDef[];
}

export const NPC_NARRATIVE_CATALOG: Record<NpcId, NpcNarrativeRecord> = {
  henrique: {
    npcId: 'henrique', // Internal ID preserved for saves; character is 100% Doutor Matheus!
    secretFavorites: ['forage_swamp_mushroom', 'food_cha_bruma', 'clandestine_relic'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Jovem Médico da Bruma', en: 'Ch. I — The Young Mist Physician' },
        body: {
          'pt-BR':
            'Doutor Matheus chegou recentemente para assumir a Clínica de Cinzaverde. Reservado e metódico, divide o plantão com a Enfermeira Josélia em uma parceria estritamente profissional e de amizade sincera.',
          en: 'Dr. Matheus recently arrived to lead the Cinzaverde Clinic. Focused and enigmatic, he shares clinic duties with Nurse Josélia in a strictly professional partnership and warm friendship.',
        },
        connectionTag: { 'pt-BR': 'Clínica · Parceiro Profissional de Josélia', en: 'Clinic · Professional Colleague of Josélia' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 3,
        title: { 'pt-BR': 'Cap. II — Cadernos de Patologia da Névoa', en: 'Ch. II — Mist Pathology Notebooks' },
        body: {
          'pt-BR':
            'Nas madrugadas, Matheus analisa amostras de sangue de moradores que desmaiaram perto da Pedreira e descobre traços de esporos idênticos aos frascos contrabandeados nos Esgotos.',
          en: 'Late at night, Matheus examines blood samples from villagers who fainted near the Quarry and traces spores identical to contraband vials sold in the Sewers.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Mercador das Sombras', en: 'Link: Shadow Merchant' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 6,
        title: { 'pt-BR': 'Cap. III — Anotações das Catacumbas', en: 'Ch. III — Catacomb Field Notes' },
        body: {
          'pt-BR':
            'Matheus revela que pediu à Bruxa Vespera contraprovas botânicas: a "fadiga da Bruma" não é doença comum, mas um selo antigo vibrando sob as Catacumbas do Cemitério.',
          en: 'Matheus confides that he asked Witch Vespera for botanical cross-checks: "Mist fatigue" is no ordinary ailment, but an ancient seal pulsing beneath the Graveyard Catacombs.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Bruxa Vespera & Catacumbas', en: 'Link: Witch Vespera & Catacombs' },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — A Fórmula do Antídoto', en: 'Ch. IV — The Antidote Formula' },
        body: {
          'pt-BR':
            'Com a ajuda de Josélia na triagem e seus registros clandestinos das Catacumbas, Dr. Matheus formula um tônico capaz de proteger Cinzaverde contra os surtos de névoa.',
          en: 'With Josélia’s clinical triage and his secret Catacomb records, Dr. Matheus completes a protective tonic shielding Cinzaverde from heavy mist outbreaks.',
        },
        connectionTag: { 'pt-BR': 'Trama Entrelaçada Completa', en: 'Intertwined Arc Complete' },
      },
    ],
    secretQuests: [
      {
        id: 'quest_matheus_2',
        npcId: 'henrique',
        minHearts: 2,
        title: { 'pt-BR': 'Amostra Bioluminescente', en: 'Bioluminescent Sample' },
        description: {
          'pt-BR': 'Dr. Matheus precisa de 2 Cogumelos do Pântano para comparar com as anotações da Clínica.',
          en: 'Dr. Matheus needs 2 Swamp Mushrooms to cross-check against his Clinic notes.',
        },
        requiredItemId: 'forage_swamp_mushroom',
        requiredQty: 2,
        rewardGold: 220,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Matheus tranca a amostra no microscópio: "Exatamente como os frascos dos Esgotos..."',
          en: 'Matheus seals the specimen under his microscope: "Just like the Sewer vials..."',
        },
      },
      {
        id: 'quest_matheus_4',
        npcId: 'henrique',
        minHearts: 4,
        title: { 'pt-BR': 'Infusão para o Plantão', en: 'Night-Shift Infusion' },
        description: {
          'pt-BR': 'Traga 1 Chá da Bruma para Dr. Matheus testar a estabilidade do tônico médico.',
          en: 'Bring 1 Mist Tea so Dr. Matheus can test his medical tonic stability.',
        },
        requiredItemId: 'food_cha_bruma',
        requiredQty: 1,
        rewardGold: 360,
        rewardItemId: 'elixir_vigor_clinic',
        rewardItemQty: 1,
        completionNote: {
          'pt-BR': 'Matheus agradece e entrega um Elixir de Vigor Pleno para suas expedições!',
          en: 'Matheus thanks you and hands over a Full Vigor Elixir for your expeditions!',
        },
      },
      {
        id: 'quest_matheus_6',
        npcId: 'henrique',
        minHearts: 6,
        title: { 'pt-BR': 'O Dossiê das Catacumbas', en: 'The Catacombs Dossier' },
        description: {
          'pt-BR': 'Entregue 1 Relíquia Clandestina ou 3 Cristais da Bruma — entregue 1 Relíquia Clandestina dos Esgotos para confirmar a origem dos selos.',
          en: 'Deliver 1 Clandestine Relic from the Sewers to verify the origin of the Catacomb seals.',
        },
        requiredItemId: 'clandestine_relic',
        requiredQty: 1,
        rewardGold: 650,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Dr. Matheus compartilha seu dossiê secreto ligando as Catacumbas ao Mercador das Sombras!',
          en: 'Dr. Matheus shares his classified dossier linking the Catacombs to the Shadow Merchant!',
        },
      },
    ],
  },

  shadow_merchant: {
    npcId: 'shadow_merchant',
    secretFavorites: ['clandestine_relic', 'crop_forbidden_mist', 'emerald_crystal'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — A Barraca no Arco dos Esgotos', en: 'Ch. I — Stall Beneath the Sewer Arch' },
        body: {
          'pt-BR':
            'Sob a tampa de bueiro da Praça Central, um vulto encapuzado mantém o comércio proibido de Cinzaverde. Ninguém conhece seu rosto, mas todos temem sua balança.',
          en: 'Beneath the Central Square manhole, a hooded figure runs Cinzaverde’s forbidden market. No one has seen his face, yet everyone whispers of his wares.',
        },
        connectionTag: { 'pt-BR': 'Esgotos Urbanos · Mercado Clandestino', en: 'Urban Sewers · Black Market' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Frascos e Remessas Noturnas', en: 'Ch. II — Nocturnal Vials & Shipments' },
        body: {
          'pt-BR':
            'Ele admite deixar amostras anônimas na porta da Clínica do Dr. Matheus — e trocar raízes raras com a Bruxa Vespera antes do amanhecer.',
          en: 'He admits slipping anonymous samples under Dr. Matheus’s Clinic door—and trading rare swamp roots with Witch Vespera before dawn.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Dr. Matheus & Bruxa Vespera', en: 'Link: Dr. Matheus & Witch Vespera' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — O Mapa das Galerias Seladas', en: 'Ch. III — Map of Sealed Galleries' },
        body: {
          'pt-BR':
            'Antigo aprendiz de cartografia de Alistair Vane, o Mercador descobriu que os esgotos e o antigo Elevador das Minas foram construídos sobre a mesma falha geológica.',
          en: 'Once a cartography apprentice of Alistair Vane, the Merchant discovered the sewers and the broken Mine Elevator sit along the same hidden fault line.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Engenheiro Marcos & Minas', en: 'Link: Engineer Marcos & Mines' },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 11,
        title: { 'pt-BR': 'Cap. IV — Guardião do Subsolo', en: 'Ch. IV — Keeper of the Underworld' },
        body: {
          'pt-BR':
            'O Mercador confia a você o pacto silencioso do subsolo: ele vende artefatos proibidos apenas a quem protege Cinzaverde das sombras que sobem das Catacumbas.',
          en: 'The Merchant trusts you with the silent pact of the underworld: he only deals forbidden artifacts to those who shield Cinzaverde from the Catacombs.',
        },
        connectionTag: { 'pt-BR': 'Segredo do Subsolo Revelado', en: 'Underworld Secret Revealed' },
      },
    ],
    secretQuests: [
      {
        id: 'quest_shadow_2',
        npcId: 'shadow_merchant',
        minHearts: 2,
        title: { 'pt-BR': 'Cristais Sem Registro', en: 'Unregistered Crystals' },
        description: {
          'pt-BR': 'Traga 2 Cristais da Bruma para o Mercador calibrar suas lanternas nos Esgotos.',
          en: 'Bring 2 Mist Crystals so the Merchant can tune his sewer lanterns.',
        },
        requiredItemId: 'emerald_crystal',
        requiredQty: 2,
        rewardGold: 320,
        rewardItemId: 'shadow_potion',
        rewardItemQty: 1,
        completionNote: {
          'pt-BR': 'O Mercador assente sob o capuz e desliza uma Poção da Sombra pelo balcão!',
          en: 'The Merchant nods beneath his hood and slides a Shadow Potion across the counter!',
        },
      },
      {
        id: 'quest_shadow_4',
        npcId: 'shadow_merchant',
        minHearts: 4,
        title: { 'pt-BR': 'Colheita Proibida', en: 'Forbidden Harvest' },
        description: {
          'pt-BR': 'Cultive e entregue 1 Flor Proibida da Bruma ao Mercador das Sombras.',
          en: 'Grow and deliver 1 Forbidden Mist Bloom to the Shadow Merchant.',
        },
        requiredItemId: 'crop_forbidden_mist',
        requiredQty: 1,
        rewardGold: 550,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': '"Poucos conseguem fazer essa semente florescer..." Ele registra você como aliado.',
          en: '"Few can make that seed bloom..." He marks you as a trusted ally.',
        },
      },
      {
        id: 'quest_shadow_6',
        npcId: 'shadow_merchant',
        minHearts: 6,
        title: { 'pt-BR': 'Selo do Subterrâneo', en: 'Seal of the Depths' },
        description: {
          'pt-BR': 'Entregue 2 Blocos de Mármore da Pedreira para reforçar o arco secreto dos Esgotos.',
          en: 'Deliver 2 Quarry Marble Blocks to reinforce the hidden Sewer arch.',
        },
        requiredItemId: 'marble_block',
        requiredQty: 2,
        rewardGold: 800,
        rewardItemId: 'unlock_scroll',
        rewardItemQty: 1,
        completionNote: {
          'pt-BR': 'O Mercador entrega um Pergaminho de Desbloqueio raro em sinal de lealdade!',
          en: 'The Merchant awards a rare Unlock Scroll in token of loyalty!',
        },
      },
    ],
  },

  marcos: {
    npcId: 'marcos',
    secretFavorites: ['marble_block', 'coal', 'bar_iron'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Arquiteto da Oficina', en: 'Ch. I — Architect of the Workshop' },
        body: {
          'pt-BR':
            'Engenheiro Marcos mantém sua Oficina cheia de plantas evolutivas (Nv. 1 a Nv. 3). Disciplinado, executa uma grande obra por dia para garantir estrutura perfeita.',
          en: 'Engineer Marcos keeps his Workshop stacked with evolutionary blueprints (Lv. 1–3). Meticulous by nature, he builds one major project per day for lasting craft.',
        },
        connectionTag: { 'pt-BR': 'Oficina · Fila de 1 Obra por Dia', en: 'Workshop · 1 Build/Day Queue' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 3,
        title: { 'pt-BR': 'Cap. II — A Planta do Elevador Quebrado', en: 'Ch. II — Blueprint of the Broken Elevator' },
        body: {
          'pt-BR':
            'Revirando arquivos antigos, Marcos mostra que o Elevador quebrado no Andar 5 das Minas foi selado propositalmente após um tremor vindo da Pedreira.',
          en: 'Digging through archived plans, Marcos reveals the broken Elevator on Mine Floor 5 was deliberately sealed after a tremor shook the Quarry.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Minas & Pedreira', en: 'Link: Mines & Quarry' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 6,
        title: { 'pt-BR': 'Cap. III — O Túnel das Catacumbas', en: 'Ch. III — The Catacombs Shaft' },
        body: {
          'pt-BR':
            'Marcos confessa que Helena forjou as vigas de ferro que impediram as Catacumbas de desabar sob a Praça da Igreja, a mando de um decreto secreto do Prefeito.',
          en: 'Marcos confides that Helena forged the iron girders keeping the Catacombs from collapsing under Church Square under a sealed Mayoral decree.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Helena & Prefeito Bartolomeu', en: 'Link: Helena & Mayor Bartolomeu' },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Renascimento de Cinzaverde', en: 'Ch. IV — Cinzaverde Reborn' },
        body: {
          'pt-BR':
            'Com mármore da Pedreira e sua Fazenda prosperando, Marcos sonha em transformar toda Cinzaverde em uma vila modelo onde tradição e engenharia convivem em harmonia.',
          en: 'With Quarry marble and your thriving Farm, Marcos dreams of turning all of Cinzaverde into a model town uniting heritage and craft.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_marcos_2',
        npcId: 'marcos',
        minHearts: 2,
        title: { 'pt-BR': 'Combustível da Serraria', en: 'Sawmill Fuel' },
        description: {
          'pt-BR': 'Traga 4 Carvões Minerais da Pedreira para aquecer a caldeira da Oficina.',
          en: 'Bring 4 Mineral Coal from the Quarry to fire up the Workshop boiler.',
        },
        requiredItemId: 'coal',
        requiredQty: 4,
        rewardGold: 260,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Marcos acende a fornalha e compartilha os mapas secretos da Pedreira!',
          en: 'Marcos lights the boiler and shares his secret Quarry maps!',
        },
      },
      {
        id: 'quest_marcos_4',
        npcId: 'marcos',
        minHearts: 4,
        title: { 'pt-BR': 'Engrenagens do Elevador', en: 'Elevator Gears' },
        description: {
          'pt-BR': 'Entregue 2 Barras de Ferro para Marcos documentar o mecanismo do Elevador das Minas.',
          en: 'Deliver 2 Iron Bars so Marcos can blueprint the Mine Elevator gearworks.',
        },
        requiredItemId: 'bar_iron',
        requiredQty: 2,
        rewardGold: 420,
        rewardItemId: 'mine_bomb',
        rewardItemQty: 3,
        completionNote: {
          'pt-BR': 'Marcos testa as engrenagens e presenteia você com 3 Bombas de Mina!',
          en: 'Marcos tests the gears and rewards you with 3 Mine Bombs!',
        },
      },
      {
        id: 'quest_marcos_6',
        npcId: 'marcos',
        minHearts: 6,
        title: { 'pt-BR': 'Pedra Angular de Mármore', en: 'Marble Cornerstone' },
        description: {
          'pt-BR': 'Traga 3 Blocos de Mármore da Pedreira para o projeto mestre de Cinzaverde.',
          en: 'Bring 3 Quarry Marble Blocks for Cinzaverde’s master architectural project.',
        },
        requiredItemId: 'marble_block',
        requiredQty: 3,
        rewardGold: 750,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Marcos grava o nome da sua Fazenda na pedra angular da Oficina!',
          en: 'Marcos carves your Farm’s name into the Workshop cornerstone!',
        },
      },
    ],
  },

  joselia: {
    npcId: 'joselia',
    secretFavorites: ['flower_lavanda_cinza', 'food_torta_frutas', 'forage_wild_berries'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Coração da Clínica', en: 'Ch. I — Heart of the Clinic' },
        body: {
          'pt-BR':
            'Enfermeira Josélia Fernandes organiza cada prontuário com carinho. Felizmente casada com Rildo Fernandes e mãe de Samuel e Matheus Henrique, trabalha ao lado do Dr. Matheus em parceria estritamente profissional.',
          en: 'Nurse Josélia Fernandes manages every chart with warmth. Happily married to Rildo Fernandes and mother of Samuel and Matheus Henrique, she works beside Dr. Matheus as a strictly professional colleague.',
        },
        connectionTag: { 'pt-BR': 'Clínica · Família Fernandes', en: 'Clinic · Fernandes Family' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 3,
        title: { 'pt-BR': 'Cap. II — Chás de Ervas da Dona Clara', en: 'Ch. II — Dona Clara’s Herbal Teas' },
        body: {
          'pt-BR':
            'Antes de virar enfermeira chefe, Josélia aprendeu infusões calmantes com Dona Clara e Samira para acalmar mineiros assustados com a Bruma — e prepara o mesmo chá para Rildo após as aulas EAD.',
          en: 'Before becoming head nurse, Josélia learned calming infusions from Dona Clara and Samira to soothe miners shaken by the Mist—and brews the same tea for Rildo after his online classes.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Dona Clara & Rildo Fernandes', en: 'Link: Dona Clara & Rildo Fernandes' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Orgulho de Mãe e Profissional', en: 'Ch. III — Mother & Caregiver' },
        body: {
          'pt-BR':
            'Josélia conta com orgulho como o pequeno Matheus Henrique sonha em ser médico como ela e o Dr. Matheus, enquanto Samuel bate todos os recordes no Fliperama Pixel & Vapor.',
          en: 'Josélia beams with pride telling how little Matheus Henrique dreams of becoming a doctor like her and Dr. Matheus, while Samuel breaks every high score at Pixel & Steam Arcade.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Amiga de Toda a Família', en: 'Ch. IV — Friend of the Whole Family' },
        body: {
          'pt-BR':
            'Na mesa aconchegante da Casa da Família Fernandes, Josélia, Rildo, Samuel e Matheus Henrique sempre guardam um lugar especial para você como grande amigo(a) da casa.',
          en: 'At the warm table of the Fernandes Family home, Josélia, Rildo, Samuel, and Matheus Henrique always save a cherished seat for you as a lifelong family friend.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_joselia_2',
        npcId: 'joselia',
        minHearts: 2,
        title: { 'pt-BR': 'Lavanda para a Enfermaria', en: 'Lavender for the Ward' },
        description: {
          'pt-BR': 'Traga 2 Lavandas Cinzentas para perfumar e acalmar os quartos da Clínica.',
          en: 'Bring 2 Ash Lavenders to soothe the Clinic recovery rooms.',
        },
        requiredItemId: 'flower_lavanda_cinza',
        requiredQty: 2,
        rewardGold: 200,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Josélia sorri radiante enquanto espalha os ramos de lavanda pela Clínica!',
          en: 'Josélia beams as she arranges the fresh lavender across the Clinic!',
        },
      },
      {
        id: 'quest_joselia_4',
        npcId: 'joselia',
        minHearts: 4,
        title: { 'pt-BR': 'Lanche do Plantão Noturno', en: 'Night-Shift Treat' },
        description: {
          'pt-BR': 'Leve 1 Torta de Frutas Silvestres para alegrar o turno da Enfermeira Josélia.',
          en: 'Bring 1 Wild Berry Pie to brighten Nurse Josélia’s shift.',
        },
        requiredItemId: 'food_torta_frutas',
        requiredQty: 1,
        rewardGold: 340,
        rewardItemId: 'tonic_energy_clinic',
        rewardItemQty: 2,
        completionNote: {
          'pt-BR': 'Josélia divide um sorriso caloroso e entrega 2 Tônicos Energéticos!',
          en: 'Josélia shares a warm smile and gifts you 2 Energy Tonics!',
        },
      },
      {
        id: 'quest_joselia_6',
        npcId: 'joselia',
        minHearts: 6,
        title: { 'pt-BR': 'Buquê das Estrelas', en: 'Starlight Bouquet' },
        description: {
          'pt-BR': 'Entregue 1 Lótus da Névoa para a coleção particular de Josélia.',
          en: 'Deliver 1 Mist Lotus for Josélia’s personal botanical journal.',
        },
        requiredItemId: 'flower_mist_lotus',
        requiredQty: 1,
        rewardGold: 520,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Josélia guarda a flor entre suas páginas favoritas com os olhos brilhando!',
          en: 'Josélia presses the flower into her favorite journal with sparkling eyes!',
        },
      },
    ],
  },

  vespera: {
    npcId: 'vespera',
    secretFavorites: ['forage_swamp_mushroom', 'food_sopa_cogumelos', 'flower_mist_lotus'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — A Cabana das Águas Esmeralda', en: 'Ch. I — Cabin of Emerald Waters' },
        body: {
          'pt-BR':
            'Isolada no Pântano da Bruma, Bruxa Vespera destila poções de fungos luminescentes e escuta o murmúrio antigo da névoa.',
          en: 'Deep in Mist Swamp, Witch Vespera distills glowing mushroom elixirs and listens to the ancient whisper of the fog.',
        },
        connectionTag: { 'pt-BR': 'Pântano · Alquimia Ancestral', en: 'Swamp · Ancient Alchemy' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Frascos Trocados no Esgoto', en: 'Ch. II — Vials Traded in the Sewers' },
        body: {
          'pt-BR':
            'Vespera revela que fornece extratos raros ao Mercador das Sombras e responde cartas anônimas de pesquisa enviadas pelo jovem Dr. Matheus.',
          en: 'Vespera reveals she trades rare extracts with the Shadow Merchant and answers anonymous research letters from young Dr. Matheus.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Dr. Matheus & Mercador das Sombras', en: 'Link: Dr. Matheus & Shadow Merchant' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — O Pacto de Alistair Vane', en: 'Ch. III — Alistair Vane’s Pact' },
        body: {
          'pt-BR':
            'Sua avó ajudou Alistair Vane a selar as 12 Cartas para impedir que a névoa das Catacumbas engolisse a Fazenda Raiz-Funda.',
          en: 'Her grandmother helped Alistair Vane bind the 12 Cards to stop the Catacomb fog from swallowing Deep-Root Farm.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Alistair Vane & 12 Cartas', en: 'Link: Alistair Vane & 12 Cards' },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 11,
        title: { 'pt-BR': 'Cap. IV — A Chama Verde', en: 'Ch. IV — The Emerald Flame' },
        body: {
          'pt-BR':
            'Pela primeira vez em anos, Vespera deixa a porta da cabana destrancada à noite — confiando que a Fazenda e o Pântano caminham juntos.',
          en: 'For the first time in years, Vespera leaves her lantern burning brightly for you—trusting Farm and Swamp walk as one.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_vespera_2',
        npcId: 'vespera',
        minHearts: 2,
        title: { 'pt-BR': 'Caldeirão de Cogumelos', en: 'Mushroom Cauldron' },
        description: {
          'pt-BR': 'Leve 1 Sopa de Cogumelos do Pântano para a Bruxa Vespera provar sua culinária.',
          en: 'Bring 1 Swamp Mushroom Soup so Witch Vespera can taste your cooking.',
        },
        requiredItemId: 'food_sopa_cogumelos',
        requiredQty: 1,
        rewardGold: 260,
        rewardItemId: 'potion_swamp_vigor',
        rewardItemQty: 2,
        completionNote: {
          'pt-BR': 'Vespera aprova o tempero e presenteia você com 2 Poções do Pântano!',
          en: 'Vespera approves the seasoning and gifts you 2 Swamp Potions!',
        },
      },
      {
        id: 'quest_vespera_4',
        npcId: 'vespera',
        minHearts: 4,
        title: { 'pt-BR': 'Enguia das Águas Negras', en: 'Eel of Dark Waters' },
        description: {
          'pt-BR': 'Pesque e entregue 1 Enguia Luminosa do Pântano para o ritual de clareza.',
          en: 'Catch and deliver 1 Luminous Swamp Eel for Vespera’s clarity ritual.',
        },
        requiredItemId: 'fish_enguia_luminosa',
        requiredQty: 1,
        rewardGold: 420,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'A luz azulada ilumina toda a cabana enquanto Vespera revela antigos versos!',
          en: 'Blue bioluminescence fills the cabin as Vespera recites ancient verses!',
        },
      },
      {
        id: 'quest_vespera_6',
        npcId: 'vespera',
        minHearts: 6,
        title: { 'pt-BR': 'Pétalas da Bruma Proibida', en: 'Petals of Forbidden Mist' },
        description: {
          'pt-BR': 'Traga 1 Flor Proibida da Bruma para selar o grimório de Vespera.',
          en: 'Bring 1 Forbidden Mist Bloom to complete Vespera’s grimoire.',
        },
        requiredItemId: 'crop_forbidden_mist',
        requiredQty: 1,
        rewardGold: 680,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Vespera confia a você o segredo supremo das poções da Bruma!',
          en: 'Vespera entrusts you with the ultimate secret of Mist alchemy!',
        },
      },
    ],
  },

  samira: {
    npcId: 'samira',
    secretFavorites: ['flower_lirio_bruma', 'honey_mist', 'food_maca_mel'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Sonho do Salão Brilho da Bruma', en: 'Ch. I — Dream of Mist Glow Salon' },
        body: {
          'pt-BR':
            'Samira trocou os palcos da capital pelo aconchego de Cinzaverde para realizar seu maior sonho: abrir um salão onde todos se sintam radiantes.',
          en: 'Samira traded capital stages for Cinzaverde’s warmth to fulfill her dream: opening a salon where everyone feels radiant.',
        },
        connectionTag: { 'pt-BR': 'Salão · Estrela da Praça', en: 'Salon · Star of the Square' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Segredos de Cadeira de Salão', en: 'Ch. II — Salon Chair Secrets' },
        body: {
          'pt-BR':
            'Enquanto apara cabelos, Samira ouve tudo: ela notou o Prefeito escondendo recibos da Pedreira e Valentin pintando retratos misteriosos à meia-noite.',
          en: 'While styling hair, Samira hears everything: she spotted the Mayor hiding Quarry receipts and Valentin painting mysterious midnight portraits.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Valentin & Prefeito', en: 'Link: Valentin & Mayor' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Amizade com Josélia e Beatriz', en: 'Ch. III — Bond with Josélia & Beatriz' },
        body: {
          'pt-BR':
            'Samira, Beatriz e Josélia planejam o grande baile anual de Cinzaverde — usando tecidos tingidos com pólen de flores silvestres da sua Fazenda.',
          en: 'Samira, Beatriz, and Josélia plan Cinzaverde’s grand annual gala using fabrics dyed with wildflowers from your Farm.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 11,
        title: { 'pt-BR': 'Cap. IV — A Luz da Praça Central', en: 'Ch. IV — Light of Central Square' },
        body: {
          'pt-BR':
            'Com o salão sempre cheio, Samira celebra ter encontrado em você e em Cinzaverde uma verdadeira família escolhida.',
          en: 'With her salon thriving, Samira celebrates finding a true chosen family in you and Cinzaverde.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_samira_2',
        npcId: 'samira',
        minHearts: 2,
        title: { 'pt-BR': 'Essência de Lírio', en: 'Lily Essence' },
        description: {
          'pt-BR': 'Traga 2 Lírios da Bruma para Samira criar sua nova colônia assinatura.',
          en: 'Bring 2 Mist Lilies so Samira can blend her new signature perfume.',
        },
        requiredItemId: 'flower_lirio_bruma',
        requiredQty: 2,
        rewardGold: 220,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': '"Simplesmente divino, meu bem!" Samira borrifa o aroma pelo salão!',
          en: '"Simply divine, darling!" Samira mists the fragrance across the salon!',
        },
      },
      {
        id: 'quest_samira_4',
        npcId: 'samira',
        minHearts: 4,
        title: { 'pt-BR': 'Sobremesa de Gala', en: 'Gala Dessert' },
        description: {
          'pt-BR': 'Leve 1 Maçã Assada com Mel para a tarde de chá no Salão Brilho da Bruma.',
          en: 'Bring 1 Baked Honey Apple for afternoon tea at Mist Glow Salon.',
        },
        requiredItemId: 'food_maca_mel',
        requiredQty: 1,
        rewardGold: 360,
        completionNote: {
          'pt-BR': 'Samira se emociona e revela fofocas preciosas sobre os tesouros do vale!',
          en: 'Samira beams and shares priceless tips about valley treasures!',
        },
      },
      {
        id: 'quest_samira_6',
        npcId: 'samira',
        minHearts: 6,
        title: { 'pt-BR': 'Ouro Líquido da Bruma', en: 'Liquid Mist Gold' },
        description: {
          'pt-BR': 'Entregue 1 Mel da Bruma para o tratamento capilar lendário de Samira.',
          en: 'Deliver 1 Mist Honey for Samira’s legendary hair elixir.',
        },
        requiredItemId: 'honey_mist',
        requiredQty: 1,
        rewardGold: 540,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'O Salão Brilho da Bruma fica famoso por toda a região graças a você!',
          en: 'Mist Glow Salon becomes renowned across the region thanks to you!',
        },
      },
    ],
  },

  bento: {
    npcId: 'bento',
    secretFavorites: ['food_clara_bread', 'forage_apple', 'food_bolo_pinha'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Guardião dos Ponteiros', en: 'Ch. I — Keeper of the Clock Hands' },
        body: {
          'pt-BR':
            'Sr. Bento cuida dos jardins e da Torre do Relógio da Praça desde jovem. Conheceu Alistair Vane quando a Fazenda ainda era cercada por carvalhos gigantes.',
          en: 'Mr. Bento has tended the Square gardens and Clock Tower since youth. He knew Alistair Vane when the Farm was ringed by giant oaks.',
        },
        connectionTag: { 'pt-BR': 'Praça · Memória de Alistair Vane', en: 'Square · Memory of Alistair Vane' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — O Dia em que o Relógio Parou', en: 'Ch. II — The Day the Clock Stopped' },
        body: {
          'pt-BR':
            'Bento lembra que o relógio da Praça travou no mesmo minuto em que o Elevador das Minas quebrou — e Marcos ainda guarda a engrenagem mestra.',
          en: 'Bento recalls the Square clock froze the exact minute the Mine Elevator broke—and Marcos still keeps the master gear.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Engenheiro Marcos & Minas', en: 'Link: Engineer Marcos & Mines' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 8,
        title: { 'pt-BR': 'Cap. III — Sementes do Passado', en: 'Ch. III — Seeds of the Past' },
        body: {
          'pt-BR':
            'Antes de partir, Alistair pediu a Bento que observasse o próximo herdeiro da Fazenda para saber se Cinzaverde voltaria a florescer.',
          en: 'Before vanishing, Alistair asked Bento to watch over the next Farm heir to see if Cinzaverde would bloom once more.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 12,
        title: { 'pt-BR': 'Cap. IV — O Legado Cumprido', en: 'Ch. IV — Legacy Fulfilled' },
        body: {
          'pt-BR':
            'Vendo suas colheitas e a cidade reunida, Bento sorri tranquilo: o tempo em Cinzaverde finalmente voltou a andar para frente.',
          en: 'Seeing your harvests and the united village, Bento smiles peacefully: time in Cinzaverde finally moves forward again.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_bento_2',
        npcId: 'bento',
        minHearts: 2,
        title: { 'pt-BR': 'Maçãs do Pomar Antigo', en: 'Apples of the Old Orchard' },
        description: {
          'pt-BR': 'Traga 3 Maçãs de Cinzaverde frescas para o Sr. Bento relembrar sua juventude.',
          en: 'Bring 3 fresh Ashgreen Apples so Mr. Bento can savor memories of his youth.',
        },
        requiredItemId: 'forage_apple',
        requiredQty: 3,
        rewardGold: 210,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Bento agradece emocionado e conta uma história inédita sobre Alistair Vane!',
          en: 'Bento thanks you warmly and shares an untold memory of Alistair Vane!',
        },
      },
      {
        id: 'quest_bento_4',
        npcId: 'bento',
        minHearts: 4,
        title: { 'pt-BR': 'Bolo de Pinha da Torre', en: 'Clocktower Pinecone Cake' },
        description: {
          'pt-BR': 'Entregue 1 Bolo de Pinha Dourada para o café da tarde do Sr. Bento.',
          en: 'Deliver 1 Golden Pinecone Cake for Mr. Bento’s afternoon tea.',
        },
        requiredItemId: 'food_bolo_pinha',
        requiredQty: 1,
        rewardGold: 380,
        completionNote: {
          'pt-BR': '"O mesmo aroma das festas antigas de Cinzaverde!"',
          en: '"The exact scent of Cinzaverde’s old harvest feasts!"',
        },
      },
      {
        id: 'quest_bento_6',
        npcId: 'bento',
        minHearts: 6,
        title: { 'pt-BR': 'Relíquia do Relojoeiro', en: 'Clockmaker’s Relic' },
        description: {
          'pt-BR': 'Mostre e entregue 1 Barra de Ouro para restaurar o pêndulo da Torre.',
          en: 'Deliver 1 Gold Bar to restore the Clock Tower pendulum.',
        },
        requiredItemId: 'bar_gold',
        requiredQty: 1,
        rewardGold: 620,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'O sino da Torre do Relógio ressoa dourado por todo o vale!',
          en: 'The Clock Tower bell chimes golden across the entire valley!',
        },
      },
    ],
  },

  helena: {
    npcId: 'helena',
    secretFavorites: ['bar_gold', 'food_strawberry_jam', 'coal'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — A Mestra da Bigorna', en: 'Ch. I — Master of the Anvil' },
        body: {
          'pt-BR':
            'Helena Ferro-Frio forja desde enxadas de pedra até lâminas de cristal da bruma. Sua forja nunca esfria graças ao carvão da Pedreira.',
          en: 'Helena Cold-Iron forges everything from stone hoes to mist-crystal blades. Her hearth stays blazing on Quarry coal.',
        },
        connectionTag: { 'pt-BR': 'Ferraria · 6 Níveis de Evolução', en: 'Forge · 6-Tier Tool Upgrades' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Vigas para as Catacumbas', en: 'Ch. II — Girders for the Catacombs' },
        body: {
          'pt-BR':
            'Helena revela que forjou os portões selados das Catacumbas junto ao Engenheiro Marcos quando os espectros começaram a rondar o Cemitério.',
          en: 'Helena reveals she forged the sealed Catacomb gates with Engineer Marcos when specters began prowling the Graveyard.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Engenheiro Marcos & Catacumbas', en: 'Link: Engineer Marcos & Catacombs' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Liga de Obsidiana e Bruma', en: 'Ch. III — Obsidian-Mist Alloy' },
        body: {
          'pt-BR':
            'Apenas combinando ouro refinado com cristais das profundezas Helena consegue temperar o lendário 6º nível das ferramentas.',
          en: 'Only by blending refined gold with deep crystals can Helena temper the legendary 6th tier of tools.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 11,
        title: { 'pt-BR': 'Cap. IV — Coração sob o Aço', en: 'Ch. IV — Heart Beneath the Steel' },
        body: {
          'pt-BR':
            'Com você ao lado, Helena baixa o martelo no fim da tarde e admite que sua maior obra sempre foi construir uma vida tranquila em Cinzaverde.',
          en: 'With you beside her, Helena sets down her hammer at dusk and admits her greatest craft is building a peaceful life in Cinzaverde.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_helena_2',
        npcId: 'helena',
        minHearts: 2,
        title: { 'pt-BR': 'Carvão para a Têmpera', en: 'Tempering Coal' },
        description: {
          'pt-BR': 'Traga 5 Carvões Minerais da Pedreira para a forja de Helena.',
          en: 'Bring 5 Mineral Coal from the Quarry for Helena’s forge.',
        },
        requiredItemId: 'coal',
        requiredQty: 5,
        rewardGold: 260,
        rewardItemId: 'bar_copper',
        rewardItemQty: 2,
        completionNote: {
          'pt-BR': 'Helena tempera o metal e entrega 2 Barras de Cobre de brinde!',
          en: 'Helena tempers the flame and hands you 2 bonus Copper Bars!',
        },
      },
      {
        id: 'quest_helena_4',
        npcId: 'helena',
        minHearts: 4,
        title: { 'pt-BR': 'Doce da Ferreira', en: 'Blacksmith’s Sweet' },
        description: {
          'pt-BR': 'Entregue 1 Compota de Morango para adoçar a tarde na Ferraria.',
          en: 'Deliver 1 Strawberry Jam to sweeten Helena’s afternoon at the Forge.',
        },
        requiredItemId: 'food_strawberry_jam',
        requiredQty: 1,
        rewardGold: 360,
        rewardItemId: 'bar_iron',
        rewardItemQty: 2,
        completionNote: {
          'pt-BR': 'Helena cora discretamente e agradece com 2 Barras de Ferro puras!',
          en: 'Helena blushes slightly and thanks you with 2 pure Iron Bars!',
        },
      },
      {
        id: 'quest_helena_6',
        npcId: 'helena',
        minHearts: 6,
        title: { 'pt-BR': 'Obra-Prima da Bruma', en: 'Mist Masterwork' },
        description: {
          'pt-BR': 'Traga 2 Cristais da Bruma para testar a têmpera de Obsidiana.',
          en: 'Bring 2 Mist Crystals to test Helena’s Obsidian tempering.',
        },
        requiredItemId: 'emerald_crystal',
        requiredQty: 2,
        rewardGold: 620,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'A bigorna brilha em verde-esmeralda — a técnica lendária está completa!',
          en: 'The anvil glows emerald—Helena’s legendary forging technique is complete!',
        },
      },
    ],
  },

  bartolomeu: {
    npcId: 'bartolomeu',
    secretFavorites: ['crop_wall_strawberry', 'proc_artisan_cheese', 'marble_block'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Carimbos e Tributos', en: 'Ch. I — Stamps and Ledgers' },
        body: {
          'pt-BR':
            'Prefeito Bartolomeu administra a Prefeitura e as obras públicas da ponte e da praça. Por trás dos regulamentos, teme que o vale fique esquecido.',
          en: 'Mayor Bartolomeu runs Town Hall and public bridge works. Behind his strict ledgers, he fears the valley fading from memory.',
        },
        connectionTag: { 'pt-BR': 'Prefeitura · Obras Públicas', en: 'Town Hall · Public Works' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — O Decreto Selado das Catacumbas', en: 'Ch. II — Sealed Catacombs Decree' },
        body: {
          'pt-BR':
            'Bartolomeu admite ter assinado o decreto que interditou a ponte e trancou as Catacumbas depois do aviso de Marcos e Helena.',
          en: 'Bartolomeu admits signing the decree sealing the bridge and Catacombs after warnings from Marcos and Helena.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Marcos & Helena', en: 'Link: Marcos & Helena' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 8,
        title: { 'pt-BR': 'Cap. III — Orgulho do Museu de Cinzaverde', en: 'Ch. III — Pride of Cinzaverde Museum' },
        body: {
          'pt-BR':
            'O Prefeito sonha em ver o Museu de Cinzaverde completo para colocar a vila de volta nos mapas oficiais da província.',
          en: 'The Mayor dreams of seeing the Cinzaverde Museum completed to put the village back on official provincial maps.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 12,
        title: { 'pt-BR': 'Cap. IV — Chave de Ouro da Vila', en: 'Ch. IV — Golden Key of the Town' },
        body: {
          'pt-BR':
            'Bartolomeu reconhece em você o verdadeiro motor de renascimento de Cinzaverde.',
          en: 'Bartolomeu recognizes you as the true driving force behind Cinzaverde’s revival.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_bartolomeu_2',
        npcId: 'bartolomeu',
        minHearts: 2,
        title: { 'pt-BR': 'Morangos do Gabinete', en: 'Mayor’s Strawberries' },
        description: {
          'pt-BR': 'Entregue 2 Morangos de Muro para adoçar a papelada do Prefeito.',
          en: 'Deliver 2 Wall-Strawberries to sweeten the Mayor’s paperwork.',
        },
        requiredItemId: 'crop_wall_strawberry',
        requiredQty: 2,
        rewardGold: 260,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Bartolomeu guarda os morangos na gaveta secreta com um sorriso enorme!',
          en: 'Bartolomeu stashes the berries in his secret desk drawer with a grin!',
        },
      },
      {
        id: 'quest_bartolomeu_4',
        npcId: 'bartolomeu',
        minHearts: 4,
        title: { 'pt-BR': 'Queijo do Conselho', en: 'Council Cheese' },
        description: {
          'pt-BR': 'Traga 1 Queijo Artesanal para o banquete da Prefeitura.',
          en: 'Bring 1 Artisan Cheese for the Town Hall banquet.',
        },
        requiredItemId: 'proc_artisan_cheese',
        requiredQty: 1,
        rewardGold: 400,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'O Conselho aplaude a qualidade artesanal da Fazenda Raiz-Funda!',
          en: 'The Town Council applauds Deep-Root Farm’s artisan quality!',
        },
      },
      {
        id: 'quest_bartolomeu_6',
        npcId: 'bartolomeu',
        minHearts: 6,
        title: { 'pt-BR': 'Mármore da Prefeitura', en: 'Town Hall Marble' },
        description: {
          'pt-BR': 'Entregue 2 Blocos de Mármore da Pedreira para a escadaria cívica.',
          en: 'Deliver 2 Quarry Marble Blocks for the civic staircase.',
        },
        requiredItemId: 'marble_block',
        requiredQty: 2,
        rewardGold: 700,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Bartolomeu outorga 2 Selos Cívicos de Honra pelo progresso do vale!',
          en: 'Bartolomeu awards 2 Civic Seals of Honor for advancing the valley!',
        },
      },
    ],
  },

  clara: {
    npcId: 'clara',
    secretFavorites: ['crop_golden_wheat', 'food_torta_frutas', 'honey_wild'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Forno da Praça', en: 'Ch. I — Hearth of the Square' },
        body: {
          'pt-BR':
            'Dona Clara acorda antes do sol para assar pães de ervas e ajudar recém-chegados com sementes frescas.',
          en: 'Dona Clara wakes before sunrise to bake herbal loaves and guide newcomers with fresh seeds.',
        },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Receitas da Família Moinho', en: 'Ch. II — Moinho Family Recipes' },
        body: {
          'pt-BR':
            'Clara ensinou suas primeiras infusões à Enfermeira Josélia e troca farinha dourada pelos peixes que Sofia traz do cais.',
          en: 'Clara taught her first herbal infusions to Nurse Josélia and trades golden flour for fish Sofia brings from the pier.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Josélia & Sofia', en: 'Link: Josélia & Sofia' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Pães para as Minas', en: 'Ch. III — Loaves for the Mines' },
        body: {
          'pt-BR':
            'Nos dias frios, Clara deixa cestos de pão na Oficina de Marcos e na porta da Clínica de Matheus.',
          en: 'On misty mornings, Clara leaves warm baskets at Marcos’s Workshop and Dr. Matheus’s Clinic.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 11,
        title: { 'pt-BR': 'Cap. IV — A Mesa Cheia de Cinzaverde', en: 'Ch. IV — Cinzaverde’s Full Table' },
        body: {
          'pt-BR':
            'Ver sua cozinha reformada perfumando a Fazenda enche o coração de Dona Clara de orgulho.',
          en: 'Seeing your upgraded farmhouse kitchen thriving fills Dona Clara’s heart with joy.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_clara_2',
        npcId: 'clara',
        minHearts: 2,
        title: { 'pt-BR': 'Trigo da Primeira Fornada', en: 'First Batch Wheat' },
        description: {
          'pt-BR': 'Traga 4 Trigos Dourados para a fornada especial da Padaria.',
          en: 'Bring 4 Golden Wheat for the Bakery’s special morning bake.',
        },
        requiredItemId: 'crop_golden_wheat',
        requiredQty: 4,
        rewardGold: 220,
        rewardItemId: 'food_clara_bread',
        rewardItemQty: 1,
        completionNote: {
          'pt-BR': 'Dona Clara retribui com um Pão da Clara recém-saído do forno!',
          en: 'Dona Clara gifts you a warm oven-fresh loaf of Clara’s Bread!',
        },
      },
      {
        id: 'quest_clara_4',
        npcId: 'clara',
        minHearts: 4,
        title: { 'pt-BR': 'Mel Silvestre da Padaria', en: 'Bakery Wild Honey' },
        description: {
          'pt-BR': 'Entregue 1 Mel Silvestre para a cobertura dourada de Dona Clara.',
          en: 'Deliver 1 Wild Honey for Dona Clara’s golden glaze.',
        },
        requiredItemId: 'honey_wild',
        requiredQty: 1,
        rewardGold: 340,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'O aroma doce toma conta de toda a Praça Central!',
          en: 'The sweet honey glaze scents the entire Central Square!',
        },
      },
      {
        id: 'quest_clara_6',
        npcId: 'clara',
        minHearts: 6,
        title: { 'pt-BR': 'Troca de Mestras Cozinheiras', en: 'Master Chefs Exchange' },
        description: {
          'pt-BR': 'Traga 1 Torta de Frutas Silvestres feita na sua cozinha.',
          en: 'Bring 1 Wild Berry Pie baked in your own kitchen.',
        },
        requiredItemId: 'food_torta_frutas',
        requiredQty: 1,
        rewardGold: 520,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Dona Clara declara sua cozinha a melhor do vale!',
          en: 'Dona Clara declares your kitchen the finest in the valley!',
        },
      },
    ],
  },

  silas: {
    npcId: 'silas',
    secretFavorites: ['crop_ash_fennel', 'forage_swamp_mushroom', 'clandestine_relic'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Boticário da Orla Norte', en: 'Ch. I — Apothecary of the North Edge' },
        body: {
          'pt-BR':
            'Dr. Silas Orvalho cataloga raízes lunares e prepara fertilizantes raros perto do Bosque Sombrio.',
          en: 'Dr. Silas Dew catalogs lunar roots and crafts rare fertilizers near the Dark Woods.',
        },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Debatendo com Dr. Matheus', en: 'Ch. II — Debates with Dr. Matheus' },
        body: {
          'pt-BR':
            'Silas e o jovem Dr. Matheus trocam ensaios sobre os esporos da Bruma — um pela botânica, outro pela clínica.',
          en: 'Silas and young Dr. Matheus exchange essays on Mist spores—one through botany, the other through clinical medicine.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Dr. Matheus & Bruxa Vespera', en: 'Link: Dr. Matheus & Witch Vespera' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — O Mistério das Flores Raras', en: 'Ch. III — Mystery of Rare Blooms' },
        body: {
          'pt-BR':
            'Silas descobriu que flores silvestres mudam de posição diariamente seguindo as correntes invisíveis da Bruma.',
          en: 'Silas discovered wildflowers shift spots each dawn along invisible Mist currents.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 11,
        title: { 'pt-BR': 'Cap. IV — Enciclopédia de Cinzaverde', en: 'Ch. IV — Cinzaverde Encyclopedia' },
        body: {
          'pt-BR':
            'Com suas amostras, Silas conclui o maior compêndio botânico já escrito no vale.',
          en: 'With your specimens, Silas completes the greatest botanical compendium in valley history.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_silas_2',
        npcId: 'silas',
        minHearts: 2,
        title: { 'pt-BR': 'Erva-Doce Pura', en: 'Pure Ash-Fennel' },
        description: {
          'pt-BR': 'Entregue 3 Ervas-Doces de Cinza para os extratos do Dr. Silas.',
          en: 'Deliver 3 Ash-Fennel for Dr. Silas’s extracts.',
        },
        requiredItemId: 'crop_ash_fennel',
        requiredQty: 3,
        rewardGold: 260,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Silas ajusta os óculos, encantado com a pureza da colheita!',
          en: 'Silas adjusts his spectacles, thrilled by the harvest purity!',
        },
      },
      {
        id: 'quest_silas_4',
        npcId: 'silas',
        minHearts: 4,
        title: { 'pt-BR': 'Esporos do Pântano', en: 'Swamp Spores' },
        description: {
          'pt-BR': 'Traga 3 Cogumelos do Pântano para o laboratório do Bosque.',
          en: 'Bring 3 Swamp Mushrooms to the Woods apothecary.',
        },
        requiredItemId: 'forage_swamp_mushroom',
        requiredQty: 3,
        rewardGold: 390,
        rewardItemId: 'fert_organic_bio',
        rewardItemQty: 4,
        completionNote: {
          'pt-BR': 'Silas retribui com 4 Biofertilizantes da Bruma!',
          en: 'Silas rewards you with 4 Organic Mist Fertilizers!',
        },
      },
      {
        id: 'quest_silas_6',
        npcId: 'silas',
        minHearts: 6,
        title: { 'pt-BR': 'Análise Clandestina', en: 'Clandestine Analysis' },
        description: {
          'pt-BR': 'Entregue 1 Relíquia Clandestina para decifrar sua composição mineral.',
          en: 'Deliver 1 Clandestine Relic to decode its mineral composition.',
        },
        requiredItemId: 'clandestine_relic',
        requiredQty: 1,
        rewardGold: 640,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Silas confirma o elo químico entre os Esgotos, a Pedreira e as Catacumbas!',
          en: 'Silas confirms the chemical link between Sewers, Quarry, and Catacombs!',
        },
      },
    ],
  },

  gideon: createStandardNpcRecord(
    'gideon',
    ['crop_mist_turnip', 'food_clara_bread', 'forage_pinecone'],
    'Espantalho do Portão Leste · Guardião da Herança de Alistair Vane',
    'East Gate Scarecrow · Keeper of Alistair Vane’s Legacy',
    'Gideão acompanha cada passo seu desde o primeiro dia na Fazenda Raiz-Funda, trocando olhares cúmplices com Sr. Bento e Bruxa Vespera sobre o despertar das 12 Cartas.',
    'Gideon has watched over your every step since Day 1 on Deep-Root Farm, sharing knowing glances with Mr. Bento and Witch Vespera about awakening the 12 Cards.'
  ),
  livia: createStandardNpcRecord(
    'livia',
    ['crop_mist_turnip', 'flower_lirio_bruma', 'food_cha_bruma'],
    'Capela & Museu · Cronista das Crônicas Antigas',
    'Chapel & Museum · Chronicler of Ancient Lore',
    'Irmã Lívia cataloga os manuscritos da Capela e ajuda na curadoria do novo Museu de Cinzaverde ao lado de Arthur e Padre Tenório.',
    'Sister Livia catalogs Chapel manuscripts and assists curating the new Cinzaverde Museum alongside Arthur and Father Tenório.'
  ),
  camila: createStandardNpcRecord(
    'camila',
    ['crop_wall_strawberry', 'food_maca_mel', 'food_peixe_grelhado'],
    'Academia Ferro & Vigor · Postura & Carisma',
    'Iron & Vigor Gym · Posture & Charisma',
    'Camila treina a resistência dos exploradores das Minas e compartilha receitas nutritivas com Mestre Bruto e Dona Clara.',
    'Camila trains Mine explorers’ stamina and shares hearty recipes with Master Bruto and Dona Clara.'
  ),
  mateus: createStandardNpcRecord(
    'mateus',
    ['fish_cavala_mar', 'food_peixe_grelhado', 'wood'],
    'Cais da Praia · Carpinteiro Naval',
    'Beach Pier · Master Shipwright',
    'Mateus trabalha com o Engenheiro Marcos nos planos do Estaleiro do Rio e sonha em navegar além da Ilha da Neblina.',
    'Mateus collaborates with Engineer Marcos on the River Shipyard plans and dreams of sailing beyond Mist Island.'
  ),
  tenorio: createStandardNpcRecord(
    'tenorio',
    ['food_clara_bread', 'crop_ash_fennel', 'food_cha_bruma'],
    'Capela Antiga · Guardião das Bênçãos & Manuscritos',
    'Ancient Chapel · Keeper of Blessings & Scrolls',
    'Padre Tenório abençoa casamentos na vila e protege os registros que ligam Alistair Vane às Catacumbas sob o adro.',
    'Father Tenório blesses village weddings and protects the records linking Alistair Vane to the Catacombs below.'
  ),
  maria_helena: createStandardNpcRecord(
    'maria_helena',
    ['flower_lirio_bruma', 'food_clara_bread', 'food_torta_frutas'],
    'Praça da Igreja · Zeladora dos Lírios',
    'Church Square · Keeper of Lilies',
    'Beata Maria Helena conhece todas as trilhas secretas de flores do vale e sussurra pistas sobre as Cartas e Relíquias perdidas.',
    'Maria Helena knows every hidden wildflower trail in the valley and shares clues about lost Cards and Relics.'
  ),
  bruto: createStandardNpcRecord(
    'bruto',
    ['food_peixe_grelhado', 'proc_artisan_cheese', 'food_clara_bread'],
    'Academia Ferro & Vigor · Treinador de Força',
    'Iron & Vigor Gym · Strength Trainer',
    'Mestre Bruto ensina golpes disciplinados com tempo de recarga preciso — nada de bater sem técnica nas Minas!',
    'Master Bruto teaches disciplined strikes with true timing—never reckless flailing inside the Mines!'
  ),
  lucas: createStandardNpcRecord(
    'lucas',
    ['crop_mist_turnip', 'proc_golden_flour', 'food_maca_mel'],
    'Loja Geral Vento-Sul · Comerciante & Parceiro',
    'South-Wind General Store · Merchant & Ally',
    'Lucas gerencia as rotas de abastecimento da vila e torce pela reforma Nv. 2 e Nv. 3 das Lojas da Praça Central.',
    'Lucas manages the village supply lines and eagerly awaits Lv. 2 and Lv. 3 Central Square Shop renovations.'
  ),
  rafael: createStandardNpcRecord(
    'rafael',
    ['wood', 'marble_block', 'food_clara_bread'],
    'Marcenaria Lenha-Forte · Móveis & Berços',
    'Strong-Wood Carpentry · Furniture & Cribs',
    'Rafael fornece madeiras nobres ao Engenheiro Marcos e entalha os móveis da Casa Reformada e o berçário das famílias.',
    'Rafael supplies seasoned timber to Engineer Marcos and carves the upgraded Farmhouse furniture and family cribs.'
  ),
  beatriz: createStandardNpcRecord(
    'beatriz',
    ['food_strawberry_jam', 'flower_rosa_noturna', 'crop_ash_fennel'],
    'Alfaiataria Agulha-Dourada · Moda & Trajes',
    'Golden-Needle Tailor · Fashion & Attire',
    'Beatriz desenha trajes exclusivos em parceria com Valentin e Samira, inspirando-se nas cores das flores do vale.',
    'Beatriz designs bespoke outfits alongside Valentin and Samira, inspired by valley wildflower palettes.'
  ),
  sofia: createStandardNpcRecord(
    'sofia',
    ['fish_salmao_real', 'fish_cavala_mar', 'crop_wall_strawberry'],
    'Cais da Bruma · Mestra Pescadora',
    'Mist Pier · Master Angler',
    'Sofia catalogou as 8 espécies de peixes de Rio, Pântano e Mar e desafia você a completar o Álbum de Pesca.',
    'Sofia cataloged all 8 River, Swamp, and Ocean fish species and challenges you to complete the Fishing Album.'
  ),
  arthur: createStandardNpcRecord(
    'arthur',
    ['relic_fossil_bruma', 'crop_ash_fennel', 'food_cha_bruma'],
    'Praça da Igreja · Cronista & Pesquisador do Museu',
    'Church Square · Chronicler & Museum Researcher',
    'Arthur decifra inscrições das Catacumbas e compartilha anotações históricas com o Dr. Matheus e o Museu de Cinzaverde.',
    'Arthur deciphers Catacomb inscriptions and shares historical notes with Dr. Matheus and the Cinzaverde Museum.'
  ),
  valentin: createStandardNpcRecord(
    'valentin',
    ['flower_rosa_noturna', 'flower_mist_lotus', 'food_royal_mead'],
    'Ateliê Pincel & Seda · Retratista & Estilista',
    'Brush & Silk Atelier · Portraitist & Stylist',
    'Valentin pinta os retratos da vila e encontra na Fazenda e nas festas com Samira inspiração para suas telas mais vibrantes.',
    'Valentin paints village portraits and finds in your Farm and Samira’s gatherings inspiration for his most vibrant canvases.'
  ),
  valdir: {
    npcId: 'valdir',
    secretFavorites: ['food_cha_bruma', 'food_clara_bread', 'food_torta_frutas'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Panfleteiro da Praça', en: 'Ch. I — The Square Pamphleteer' },
        body: {
          'pt-BR':
            'Irmão Valdir prepara maços de panfletos amarelos na Igreja Evangélica pela manhã e passa as tardes na Praça Central alertando o vale sobre salvação, Terra Plana e conspirações da Bruma.',
          en: 'Brother Valdir prepares stacks of yellow flyers at the Evangelical Church in the morning and spends afternoons in Central Square warning the valley about salvation, Flat Earth, and Mist conspiracies.',
        },
        connectionTag: { 'pt-BR': 'Igreja Evangélica · Praça Central (13h–18h)', en: 'Evangelical Church · Central Square (13:00–18:00)' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 3,
        title: { 'pt-BR': 'Cap. II — Pavio Curto & Celulares Quebrados', en: 'Ch. II — Short Fuse & Broken Phones' },
        body: {
          'pt-BR':
            'Sempre que alguém recusa seus folhetos, Valdir explode de raiva e espatifa o celular no chão antes de correr para a Igreja Evangélica buscando acalmar o coração.',
          en: 'Whenever someone refuses his flyers, Valdir blows his top and smashes his phone on the ground before storming back to the Evangelical Church to calm his heart.',
        },
        connectionTag: { 'pt-BR': 'Segredo: Adora Chá da Bruma', en: 'Secret: Loves Mist Tea' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 5,
        title: { 'pt-BR': 'Cap. III — Solidão e os 14 Celulares', en: 'Ch. III — Loneliness & 14 Phones' },
        body: {
          'pt-BR':
            'Ao conquistar sua confiança (4+ corações), Valdir revela que perdeu o emprego na cidade grande e se sentiu tão sozinho que buscou respostas em vídeos mirabolantes — confessando já ter quebrado 14 celulares e guardando uma Carta Mística num panfleto antigo!',
          en: 'Upon earning his trust (4+ hearts), Valdir reveals he lost his big-city job and felt so lonely he spiraled into wild conspiracy videos—confessing to breaking 14 cell phones and keeping a Mystic Card tucked inside an old flyer!',
        },
        connectionTag: { 'pt-BR': 'Recompensa 4♥: 1 Carta Mística', en: '4♥ Reward: 1 Mystic Card' },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 9,
        title: { 'pt-BR': 'Cap. IV — Paz Além das Teorias', en: 'Ch. IV — Peace Beyond Theories' },
        body: {
          'pt-BR':
            'Com uma amizade sincera e xícaras de Chá da Bruma, Valdir finalmente redescobre a calma na comunidade da Igreja Evangélica e até ri dos próprios panfletos.',
          en: 'With genuine friendship and warm cups of Mist Tea, Valdir finally rediscovers calm within the Evangelical Church community and even laughs at his own flyers.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_valdir_2',
        npcId: 'valdir',
        minHearts: 2,
        title: { 'pt-BR': 'Chá Para os Nervos', en: 'Tea For Frayed Nerves' },
        description: {
          'pt-BR': 'Entregue 1 Chá da Bruma ao Irmão Valdir para ajudar a acalmar seus nervos.',
          en: 'Bring 1 Mist Tea to Brother Valdir to help soothe his frayed nerves.',
        },
        requiredItemId: 'food_cha_bruma',
        requiredQty: 1,
        rewardGold: 180,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Valdir toma um gole quente e respira fundo pela primeira vez na semana!',
          en: 'Valdir takes a warm sip and breathes deeply for the first time all week!',
        },
      },
      {
        id: 'quest_valdir_4',
        npcId: 'valdir',
        minHearts: 4,
        title: { 'pt-BR': 'Lanche de Casa', en: 'Taste of Home' },
        description: {
          'pt-BR': 'Traga 1 Torta de Frutas Silvestres que lembre ao Valdir a mesa de família.',
          en: 'Bring 1 Wild Berry Pie to remind Valdir of warm family meals back home.',
        },
        requiredItemId: 'food_torta_frutas',
        requiredQty: 1,
        rewardGold: 320,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Os olhos de Valdir se enchem de gratidão: "Isso tem gosto de lar de verdade..."',
          en: 'Valdir’s eyes well up with gratitude: "This tastes like a real home..."',
        },
      },
    ],
  },

  // ===== Bloco 4: 19 Novos Moradores das 6 Famílias de Cinzaverde =====
  otavio_alencar: createStandardNpcRecord(
    'otavio_alencar',
    ['wood', 'food_clara_bread', 'food_bolo_pinha'],
    'Marceneiro aposentado da Família Alencar e velho amigo do seu avô Alistair Vane',
    'Retired carpenter of the Alencar Family and longtime friend of your grandfather Alistair Vane',
    'Ajudou a levantar os celeiros antigos do vale e guarda cartas preciosas de Alistair no quarto do Bairro Residencial Norte.',
    'Helped frame the valley’s earliest barns and keeps Alistair’s cherished letters inside his North Residential bedroom.'
  ),
  cecilia_alencar: createStandardNpcRecord(
    'cecilia_alencar',
    ['food_strawberry_jam', 'crop_wall_strawberry', 'flower_lavanda_cinza'],
    'Bordadeira e doceira da Família Alencar',
    'Embroiderer and jam maker of the Alencar Family',
    'Enche a casa do Bairro Residencial Norte com cheiro de compota de morango e borda toalhas para a Capela Católica.',
    'Fills the North Residential house with strawberry preserve aroma and embroiders altar linens for the Catholic Chapel.'
  ),
  marina_alencar: createStandardNpcRecord(
    'marina_alencar',
    ['flower_lirio_bruma', 'flower_mist_lotus', 'honey_mist'],
    'Botânica e fotógrafa da Bruma (Romanceável · Família Alencar)',
    'Mist botanist and photographer (Romanceable · Alencar Family)',
    'Documenta flores raras sob a neblina e guarda seu Diário Fotográfico da Flora da Bruma em seu quarto trancado até 4 corações.',
    'Documents rare mist blossoms and safeguards her Mist Flora Photo Diary inside her bedroom locked until 4 hearts.'
  ),
  pastor_jonas: createStandardNpcRecord(
    'pastor_jonas',
    ['food_clara_bread', 'food_cha_bruma', 'forage_apple'],
    'Pastor sereno da Igreja Evangélica · Família Nogueira',
    'Serene pastor of the Evangelical Church · Nogueira Family',
    'Conduz os cultos na Alameda das Lanternas com sabedoria e paciência — sendo o contraponto sereno às teorias do Irmão Valdir.',
    'Leads services on Lantern Lane with wisdom and warmth—a calm counterpoint to Brother Valdir’s wild theories.'
  ),
  ester_nogueira: createStandardNpcRecord(
    'ester_nogueira',
    ['food_torta_frutas', 'flower_lavanda_cinza', 'honey_wild'],
    'Professora das crianças de Cinzaverde · Família Nogueira',
    'Cinzaverde schoolteacher · Nogueira Family',
    'Ensina Pedrinho, Bia e Matheus Henrique com carinho e acredita que a educação dissipa qualquer medo da Bruma.',
    'Teaches Pedrinho, Bia, and Matheus Henrique with patience and believes curiosity dispels every fear of the Mist.'
  ),
  gabriel_nogueira: createStandardNpcRecord(
    'gabriel_nogueira',
    ['wood', 'food_mist_coffee', 'food_bolo_pinha'],
    'Músico acústico e luthier (Romanceável · Família Nogueira)',
    'Acoustic musician and luthier (Romanceable · Nogueira Family)',
    'Talha violões na Alameda das Lanternas e guarda composições inéditas sobre Cinzaverde em seu quarto de música.',
    'Crafts acoustic guitars on Lantern Lane and keeps original Cinzaverde compositions inside his music bedroom.'
  ),
  vitor_vasconcelos: createStandardNpcRecord(
    'vitor_vasconcelos',
    ['proc_artisan_cheese', 'food_mist_coffee', 'clandestine_relic'],
    'Contador municipal reservado · Família Vasconcelos',
    'Reserved municipal accountant · Vasconcelos Family',
    'Mantém aparência impecável no Largo do Relógio, mas às vezes explode de impaciência — e já foi visto rondando o bueiro à noite.',
    'Keeps spotless appearances in Clock Square, yet snaps with sudden impatience—and has been seen lurking near the sewer manhole at night.'
  ),
  monica_vasconcelos: createStandardNpcRecord(
    'monica_vasconcelos',
    ['relic_fossil_bruma', 'marble_block', 'flower_rosa_noturna'],
    'Colecionadora de antiguidades · Família Vasconcelos',
    'Antiques collector · Vasconcelos Family',
    'Sonha em catalogar cada relíquia de Cinzaverde junto ao Museu, sem desconfiar das escapadas noturnas do marido Vitor.',
    'Dreams of cataloging every Cinzaverde relic with the Museum, unaware of her husband Vitor’s late-night errands.'
  ),
  isabela_vasconcelos: createStandardNpcRecord(
    'isabela_vasconcelos',
    ['flower_rosa_noturna', 'food_cha_bruma', 'forage_swamp_mushroom'],
    'Escritora de romances góticos (Romanceável · Família Vasconcelos)',
    'Gothic romance novelist (Romanceable · Vasconcelos Family)',
    'Escreve à luz de velas no Largo do Relógio e guarda manuscritos secretos sobre as lendas da Bruma em seu quarto.',
    'Writes by candlelight in Clock Square and locks secret manuscripts about Mist legends inside her bedroom.'
  ),
  pedrinho_vasconcelos: createStandardNpcRecord(
    'pedrinho_vasconcelos',
    ['forage_apple', 'food_maca_mel', 'food_torta_frutas'],
    'Garoto curioso de 8 anos · Família Vasconcelos',
    'Curious 8-year-old boy · Vasconcelos Family',
    'Corre ao redor da fonte da Praça Central à tarde imaginando aventuras épicas pelas Minas e pela Fazenda.',
    'Races around Central Square’s fountain each afternoon imagining grand adventures through the Mines and Farm.'
  ),
  tereza_ferraz: createStandardNpcRecord(
    'tereza_ferraz',
    ['marble_block', 'emerald_crystal', 'coal'],
    'Geóloga veterana da Pedreira Norte · Família Ferraz',
    'Veteran geologist of North Quarry · Ferraz Family',
    'Lê as camadas de pedra e mármore do norte como um livro aberto e criou Cauã e Bia no respeito à natureza.',
    'Reads northern stone and marble strata like an open book and raised Cauã and Bia to cherish nature.'
  ),
  caua_ferraz: createStandardNpcRecord(
    'caua_ferraz',
    ['forage_pinecone', 'forage_wild_berries', 'food_peixe_grelhado'],
    'Guia de trilhas e protetor da fauna (Romanceável · Família Ferraz)',
    'Trail guide and wildlife protector (Romanceable · Ferraz Family)',
    'Conhece cada atalho entre a Pedreira e a Cachoeira e guarda mapas raros do vale em seu quarto na Estrada da Pedreira.',
    'Knows every hidden trail from Quarry to Waterfall and keeps hand-drawn valley maps inside his bedroom.'
  ),
  bia_ferraz: createStandardNpcRecord(
    'bia_ferraz',
    ['flower_lirio_bruma', 'forage_wild_berries', 'honey_wild'],
    'Garota de 7 anos amiga dos animais · Família Ferraz',
    '7-year-old friend of animals · Ferraz Family',
    'Adora fazer coroas de flores e brincar com os coelhos e o cão caramelo de Cinzaverde.',
    'Loves weaving wildflower crowns and playing with Cinzaverde’s rabbits and friendly caramel dog.'
  ),
  raimundo_moreira: createStandardNpcRecord(
    'raimundo_moreira',
    ['fish_cavala_mar', 'fish_salmao_real', 'food_peixe_grelhado'],
    'Pescador veterano da Vila do Cais · Família Moreira',
    'Veteran fisherman of Pier Village · Moreira Family',
    'Navega pelas águas brumosas há quarenta anos e conhece lendas antigas sobre a Ilha da Bruma.',
    'Has sailed misty waters for forty years and knows ancient seafaring legends about Mist Island.'
  ),
  lucia_moreira: createStandardNpcRecord(
    'lucia_moreira',
    ['flower_lavanda_cinza', 'food_torta_frutas', 'proc_golden_flour'],
    'Artesã de cerâmica e redes · Família Moreira',
    'Ceramics and fishing-net artisan · Moreira Family',
    'Enfeita a Vila do Cais com vasos marinhos artesanais e recebe todo vizinho com um sorriso caloroso.',
    'Decorates Pier Village with coastal ceramics and greets every neighbor with genuine warmth.'
  ),
  taina_moreira: createStandardNpcRecord(
    'taina_moreira',
    ['fish_salmao_real', 'flower_mist_lotus', 'food_sopa_cogumelos'],
    'Bióloga marinha (Romanceável · Família Moreira)',
    'Marine biologist (Romanceable · Moreira Family)',
    'Pesquisa a fauna luminosa da foz do rio e da Ilha da Bruma, mantendo um laboratório de anotações em seu quarto.',
    'Researches glowing marine life near the river mouth and Mist Island, keeping a tidy research lab in her bedroom.'
  ),
  rildo_fernandes: createStandardNpcRecord(
    'rildo_fernandes',
    ['food_mist_coffee', 'food_clara_bread', 'proc_artisan_cheese'],
    'Esposo da Enfermeira Josélia Fernandes & Professor de Informática EAD',
    'Husband of Nurse Josélia Fernandes & Remote IT Teacher',
    'Trabalha no escritório da Casa Fernandes dando aulas para uma escola da Capital e passeia pela Praça com a família no fim da tarde.',
    'Teaches remote IT classes for a Capital school from his home study and strolls Central Square with his family at dusk.'
  ),
  samuel_fernandes: createStandardNpcRecord(
    'samuel_fernandes',
    ['food_maca_mel', 'food_torta_frutas', 'crop_wall_strawberry'],
    'Adolescente de 13 anos apaixonado por fliperama · Família Fernandes',
    '13-year-old arcade enthusiast · Fernandes Family',
    'Filho mais velho de Rildo e Josélia; passa as tardes dentro do Fliperama Pixel & Vapor comentando recordes e pelúcias!',
    'Eldest son of Rildo and Josélia; spends afternoons inside Pixel & Steam Arcade talking about high scores and plushies!'
  ),
  matheus_henrique: createStandardNpcRecord(
    'matheus_henrique',
    ['forage_apple', 'food_maca_mel', 'flower_lavanda_cinza'],
    'Garoto de 7 anos que sonha em ser médico · Família Fernandes',
    '7-year-old boy who dreams of becoming a doctor · Fernandes Family',
    'Filho caçula de Rildo e Josélia; admira a mãe e o Dr. Matheus, adora brincar de estetoscópio e visitar a Clínica.',
    'Youngest son of Rildo and Josélia; admires his mom and Dr. Matheus, loves toy stethoscopes, and loves visiting the Clinic.'
  ),
};

function createStandardNpcRecord(
  npcId: NpcId,
  secretFavorites: readonly ItemId[],
  rolePt: string,
  roleEn: string,
  threadPt: string,
  threadEn: string
): NpcNarrativeRecord {
  const fav1 = secretFavorites[0];
  const fav2 = secretFavorites[1] ?? fav1;
  const fav3 = secretFavorites[2] ?? fav1;

  return {
    npcId,
    secretFavorites,
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Raízes em Cinzaverde', en: 'Ch. I — Roots in Cinzaverde' },
        body: { 'pt-BR': rolePt + '. ' + threadPt, en: roleEn + '. ' + threadEn },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 3,
        title: { 'pt-BR': 'Cap. II — Laços do Vale', en: 'Ch. II — Bonds of the Valley' },
        body: {
          'pt-BR':
            'Ao ganhar confiança, compartilha memórias de como a Bruma mudou o ritmo da cidade e como a chegada da Fazenda devolveu esperança a todos.',
          en: 'As trust grows, shares memories of how the Mist changed town life and how your Farm restored hope to everyone.',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — O Segredo Compartilhado', en: 'Ch. III — The Shared Secret' },
        body: {
          'pt-BR':
            'Confidencia detalhes sobre as obras do Engenheiro Marcos, as pesquisas do Dr. Matheus na Clínica e os rumores das galerias sob a Praça.',
          en: 'Confides observations connecting Engineer Marcos’s projects, Dr. Matheus’s Clinic research, and rumors beneath the Square.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Amizade Verdadeira', en: 'Ch. IV — True Companionship' },
        body: {
          'pt-BR':
            'Considera você parte indispensável da história viva de Cinzaverde, sempre pronto a celebrar cada conquista do vale.',
          en: 'Considers you an irreplaceable part of Cinzaverde’s living story, always ready to celebrate every milestone.',
        },
      },
    ],
    secretQuests: [
      {
        id: `quest_${npcId}_2`,
        npcId,
        minHearts: 2,
        title: { 'pt-BR': 'Pedido de Confiança (2♥)', en: 'Trust Request (2♥)' },
        description: {
          'pt-BR': 'Entregue 1 item predileto secreto para fortalecer o vínculo e revelar pistas do vale.',
          en: 'Deliver 1 favorite item to deepen trust and uncover valley clues.',
        },
        requiredItemId: fav1,
        requiredQty: 1,
        rewardGold: 220,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Vínculo fortalecido! Uma nova história secreta de Cinzaverde foi registrada.',
          en: 'Bond deepened! A new secret story of Cinzaverde has been recorded.',
        },
      },
      {
        id: `quest_${npcId}_4`,
        npcId,
        minHearts: 4,
        title: { 'pt-BR': 'Entrega Rara (4♥)', en: 'Rare Delivery (4♥)' },
        description: {
          'pt-BR': 'Ajude com uma entrega especial ligada às histórias entrelaçadas de Cinzaverde.',
          en: 'Assist with a special delivery tied to Cinzaverde’s intertwined tales.',
        },
        requiredItemId: fav2,
        requiredQty: 1,
        rewardGold: 360,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Entrega concluída! O morador confia ainda mais nos segredos do vale a você.',
          en: 'Delivery complete! The villager entrusts deeper valley secrets to you.',
        },
      },
      {
        id: `quest_${npcId}_6`,
        npcId,
        minHearts: 6,
        title: { 'pt-BR': 'Segredo do Vale (6♥)', en: 'Valley Secret (6♥)' },
        description: {
          'pt-BR': 'Complete este gesto final de confiança para receber uma recompensa especial.',
          en: 'Complete this final act of trust to receive a special reward.',
        },
        requiredItemId: fav3,
        requiredQty: 1,
        rewardGold: 550,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Missão secreta concluída! A história completa deste morador agora brilha no Diário.',
          en: 'Secret quest complete! This villager’s full story now shines in your Ledger.',
        },
      },
    ],
  };
}

export function isNpcSecretFavorite(npcId: NpcId, itemId: ItemId): boolean {
  const rec = NPC_NARRATIVE_CATALOG[npcId];
  return Boolean(rec && rec.secretFavorites.includes(itemId));
}

export function getNpcSecretFavorites(npcId: NpcId): readonly ItemId[] {
  return NPC_NARRATIVE_CATALOG[npcId]?.secretFavorites ?? [];
}
