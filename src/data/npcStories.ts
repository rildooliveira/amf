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
    npcId: 'henrique', // Internal ID preserved for saves; character is 100% Dr. Zenon Arquimedes!
    secretFavorites: ['forage_swamp_mushroom', 'food_cha_bruma', 'clandestine_relic'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Médico Pesquisador da Bruma', en: 'Ch. I — The Mist Research Physician' },
        body: {
          'pt-BR':
            'Dr. Zenon Arquimedes chegou recentemente para assumir a Clínica de Cinzaverde. Reservado e metódico, divide o plantão com a Enfermeira Josélia Fernandes em uma parceria estritamente profissional e de amizade sincera.',
          en: 'Dr. Zenon Arquimedes recently arrived to lead the Cinzaverde Clinic. Focused and enigmatic, he shares clinic duties with Nurse Josélia Fernandes in a strictly professional partnership and warm friendship.',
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
            'Nas madrugadas, Dr. Zenon analisa amostras de sangue de moradores que desmaiaram perto da Pedreira e descobre traços de esporos idênticos aos frascos contrabandeados nos Esgotos.',
          en: 'Late at night, Dr. Zenon examines blood samples from villagers who fainted near the Quarry and traces spores identical to contraband vials sold in the Sewers.',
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
            'Dr. Zenon Arquimedes revela que pediu à Bruxa Vespera contraprovas botânicas: a "fadiga da Bruma" não é doença comum, mas um selo antigo vibrando sob as Catacumbas do Cemitério.',
          en: 'Dr. Zenon Arquimedes confides that he asked Witch Vespera for botanical cross-checks: "Mist fatigue" is no ordinary ailment, but an ancient seal pulsing beneath the Graveyard Catacombs.',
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
            'Com a ajuda da Enfermeira Josélia na triagem e seus registros clandestinos das Catacumbas, Dr. Zenon Arquimedes formula um tônico capaz de proteger Cinzaverde contra os surtos de névoa.',
          en: 'With Nurse Josélia’s clinical triage and his secret Catacomb records, Dr. Zenon Arquimedes completes a protective tonic shielding Cinzaverde from heavy mist outbreaks.',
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
          'pt-BR': 'Dr. Zenon Arquimedes precisa de 2 Cogumelos do Pântano para comparar com as anotações da Clínica.',
          en: 'Dr. Zenon Arquimedes needs 2 Swamp Mushrooms to cross-check against his Clinic notes.',
        },
        requiredItemId: 'forage_swamp_mushroom',
        requiredQty: 2,
        rewardGold: 220,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Dr. Zenon tranca a amostra no microscópio: "Exatamente como os frascos dos Esgotos..."',
          en: 'Dr. Zenon seals the specimen under his microscope: "Just like the Sewer vials..."',
        },
      },
      {
        id: 'quest_matheus_4',
        npcId: 'henrique',
        minHearts: 4,
        title: { 'pt-BR': 'Infusão para o Plantão', en: 'Night-Shift Infusion' },
        description: {
          'pt-BR': 'Traga 1 Chá da Bruma para Dr. Zenon Arquimedes testar a estabilidade do tônico médico.',
          en: 'Bring 1 Mist Tea so Dr. Zenon Arquimedes can test his medical tonic stability.',
        },
        requiredItemId: 'food_cha_bruma',
        requiredQty: 1,
        rewardGold: 360,
        rewardItemId: 'elixir_vigor_clinic',
        rewardItemQty: 1,
        completionNote: {
          'pt-BR': 'Dr. Zenon agradece e entrega um Elixir de Vigor Pleno para suas expedições!',
          en: 'Dr. Zenon thanks you and hands over a Full Vigor Elixir for your expeditions!',
        },
      },
      {
        id: 'quest_matheus_6',
        npcId: 'henrique',
        minHearts: 6,
        title: { 'pt-BR': 'O Dossiê das Catacumbas', en: 'The Catacombs Dossier' },
        description: {
          'pt-BR': 'Entregue 1 Relíquia Clandestina dos Esgotos para o Dr. Zenon confirmar a origem dos selos.',
          en: 'Deliver 1 Clandestine Relic from the Sewers so Dr. Zenon can verify the Catacomb seals.',
        },
        requiredItemId: 'clandestine_relic',
        requiredQty: 1,
        rewardGold: 650,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Dr. Zenon Arquimedes compartilha seu dossiê secreto ligando as Catacumbas ao Mercador das Sombras!',
          en: 'Dr. Zenon Arquimedes shares his classified dossier linking the Catacombs to the Shadow Merchant!',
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
            'Ele admite deixar amostras anônimas na porta da Clínica do Dr. Zenon Arquimedes — e trocar raízes raras com a Bruxa Vespera antes do amanhecer.',
          en: 'He admits slipping anonymous samples under Dr. Zenon Arquimedes’s Clinic door—and trading rare swamp roots with Witch Vespera before dawn.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Dr. Zenon & Bruxa Vespera', en: 'Link: Dr. Zenon & Witch Vespera' },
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
            'Enfermeira Josélia Fernandes organiza cada prontuário com carinho. Felizmente casada com o professor Rildo Fernandes e mãe de Samuel e Matheus Henrique, trabalha ao lado do Dr. Zenon Arquimedes em parceria estritamente profissional.',
          en: 'Nurse Josélia Fernandes manages every chart with warmth. Happily married to Professor Rildo Fernandes and mother of Samuel and Matheus Henrique, she works beside Dr. Zenon Arquimedes as a strictly professional colleague.',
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
        title: { 'pt-BR': 'Cap. III — Orgulho de Mãe e Parceira da Clínica', en: 'Ch. III — Proud Mother & Clinic Partner' },
        body: {
          'pt-BR':
            'Josélia sorri falando da parceria exemplar com o Dr. Zenon Arquimedes na Clínica e de sua vida feliz ao lado do marido Rildo Fernandes. Se diverte com o filho adolescente Samuel viciado em bater recordes no Fliperama e se emociona vendo o caçula Matheus Henrique sonhar em ser médico.',
          en: 'Josélia beams about her stellar professional partnership with Dr. Zenon Arquimedes at the Clinic and her happy marriage with Rildo Fernandes. She laughs at teen son Samuel’s Arcade obsession and melts watching 7-year-old Matheus Henrique dream of becoming a doctor.',
        },
        connectionTag: { 'pt-BR': 'Clínica · Dr. Zenon & Família Fernandes', en: 'Clinic · Dr. Zenon & Fernandes Family' },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Lar Acolhedor da Família Fernandes', en: 'Ch. IV — The Warm Fernandes Hearth' },
        body: {
          'pt-BR':
            'Entre os plantões com o Dr. Zenon Arquimedes e os jantares barulhentos com Rildo, Samuel e o pequeno Matheus Henrique, Josélia faz questão de guardar sempre uma xícara de café quente para você como grande amigo(a) da família.',
          en: 'Between Clinic shifts beside Dr. Zenon Arquimedes and lively dinners with Rildo, Samuel, and little Matheus Henrique, Josélia always keeps a warm mug of coffee ready for you as a cherished family friend.',
        },
        connectionTag: { 'pt-BR': 'Amizade Verdadeira · Família Fernandes', en: 'True Friendship · Fernandes Family' },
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
            'Vespera revela que fornece extratos raros ao Mercador das Sombras e responde cartas anônimas de pesquisa enviadas pelo Dr. Zenon Arquimedes.',
          en: 'Vespera reveals she trades rare extracts with the Shadow Merchant and answers anonymous research letters from Dr. Zenon Arquimedes.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Dr. Zenon & Mercador das Sombras', en: 'Link: Dr. Zenon & Shadow Merchant' },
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
            'Nos dias frios, Clara deixa cestos de pão na Oficina de Marcos e na porta da Clínica do Dr. Zenon Arquimedes.',
          en: 'On misty mornings, Clara leaves warm baskets at Marcos’s Workshop and Dr. Zenon Arquimedes’s Clinic.',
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
        title: { 'pt-BR': 'Cap. II — Debatendo com Dr. Zenon Arquimedes', en: 'Ch. II — Debates with Dr. Zenon Arquimedes' },
        body: {
          'pt-BR':
            'Silas e o Dr. Zenon Arquimedes trocam ensaios sobre os esporos da Bruma — um pela botânica, outro pela medicina clínica.',
          en: 'Silas and Dr. Zenon Arquimedes exchange essays on Mist spores—one through botany, the other through clinical medicine.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Dr. Zenon & Bruxa Vespera', en: 'Link: Dr. Zenon & Witch Vespera' },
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

  gideon: {
    npcId: 'gideon',
    secretFavorites: ['crop_mist_turnip', 'food_clara_bread', 'forage_pinecone'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Guardião de Estopa', en: 'Ch. I — The Burlap Guardian' },
        body: {
          'pt-BR':
            'Costurado por Alistair Vane sob um eclipse de névoa, Gideão vigia o Portão Leste de Raiz-Funda com ironia afiada e coração leal.',
          en: 'Stitched by Alistair Vane beneath a misty eclipse, Gideon watches Deep-Root’s East Gate with dry wit and fierce loyalty.',
        },
        connectionTag: { 'pt-BR': 'Fazenda Raiz-Funda · Legado Vane', en: 'Deep-Root Farm · Vane Legacy' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 3,
        title: { 'pt-BR': 'Cap. II — Conversas com a Bruxa', en: 'Ch. II — Midnight Chats with Vespera' },
        body: {
          'pt-BR':
            'Gideão confessa que nas noites de neblina densa ouve corvos enviados pela Bruxa Vespera trazendo notícias dos selos das Catacumbas.',
          en: 'Gideon confides that on foggy nights Witch Vespera’s ravens perch on his hat bearing updates on the Catacomb seals.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Bruxa Vespera', en: 'Link: Witch Vespera' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 6,
        title: { 'pt-BR': 'Cap. III — A Última Promessa de Alistair', en: 'Ch. III — Alistair’s Final Promise' },
        body: {
          'pt-BR':
            'Antes de partir, Alistair pediu a Gideão que nunca deixasse seu neto(a) enfrentar a Bruma sozinho(a) — nem perder o senso de humor nas manhãs de chuva.',
          en: 'Before departing, Alistair asked Gideon never to let his grandchild face the Mist alone—nor lose their sense of humor on rainy mornings.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Palha, Coragem e Raízes', en: 'Ch. IV — Straw, Courage & Roots' },
        body: {
          'pt-BR':
            'Ver Raiz-Funda florescendo novamente enche o espantalho de orgulho silencioso: "Talvez eu só tenha estopa no peito, mas bato palmas por você, novato."',
          en: 'Watching Deep-Root thrive fills the scarecrow with quiet pride: "I may only have straw in my chest, rookie, yet I’m cheering louder than anyone."',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_gideon_2',
        npcId: 'gideon',
        minHearts: 2,
        title: { 'pt-BR': 'Amuleto de Pinha do Portão', en: 'Gatekeeper’s Pinecone Charm' },
        description: {
          'pt-BR': 'Traga 3 Pinhas do Bosque para Gideão reforçar o espanta-corvos do portão.',
          en: 'Bring 3 Forest Pinecones so Gideon can reinforce his crow-ward charm.',
        },
        requiredItemId: 'forage_pinecone',
        requiredQty: 3,
        rewardGold: 220,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Gideão pendura as pinhas no chapéu e sorri torto: "Agora os corvos vão pensar duas vezes!"',
          en: 'Gideon pins the pinecones to his brim with a wry grin: "Now those crows will think twice!"',
        },
      },
    ],
  },
  livia: {
    npcId: 'livia',
    secretFavorites: ['crop_mist_turnip', 'flower_lirio_bruma', 'food_cha_bruma'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — A Cronista da Capela', en: 'Ch. I — Chronicler of the Chapel' },
        body: {
          'pt-BR':
            'Irmã Lívia restaura pergaminhos antigos sob os vitrais da Igreja Católica de Cinzaverde — onde se dedica exclusivamente à paróquia ao lado de Padre Tenório.',
          en: 'Sister Livia restores ancient parchments beneath the Catholic Chapel’s stained glass—devoted strictly to her parish alongside Father Tenório.',
        },
        connectionTag: { 'pt-BR': 'Igreja Católica · Museu', en: 'Catholic Church · Museum' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Tinta de Lírio', en: 'Ch. II — Lily-Petal Ink' },
        body: {
          'pt-BR':
            'Lívia descobriu que os monges antigos misturavam pólen de Lírio da Bruma à tinta para que os registros nunca apagassem na umidade.',
          en: 'Livia discovered early chroniclers mixed Mist Lily pollen into ink so village records would never fade in the valley damp.',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Sussurros das Catacumbas', en: 'Ch. III — Whispers Below the Yard' },
        body: {
          'pt-BR':
            'Ao organizar o arquivo com Arthur, Lívia encontrou mapas antigos alertando sobre cultistas que profanaram os túneis de esgoto sob a Praça.',
          en: 'Sorting archives with Arthur, Livia uncovered old maps warning of occultists trespassing into the sewer tunnels beneath the Square.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Arthur & Museu', en: 'Link: Arthur & Museum' },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Crônica da Esperança', en: 'Ch. IV — Chronicle of Hope' },
        body: {
          'pt-BR':
            'Lívia dedicou um capítulo inteiro dos anais da Capela ao renascimento da Fazenda Raiz-Funda sob suas mãos.',
          en: 'Livia devoted an entire chapter of the Chapel annals to Deep-Root Farm’s rebirth under your care.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_livia_2',
        npcId: 'livia',
        minHearts: 2,
        title: { 'pt-BR': 'Lírios para os Manuscritos', en: 'Lilies for the Manuscripts' },
        description: {
          'pt-BR': 'Entregue 2 Lírios da Bruma para Irmã Lívia preparar tinta dourada de restauração.',
          en: 'Deliver 2 Mist Lilies so Sister Livia can mix golden restoration ink.',
        },
        requiredItemId: 'flower_lirio_bruma',
        requiredQty: 2,
        rewardGold: 260,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Irmã Lívia ilumina uma página inteira com a nova tinta aromática!',
          en: 'Sister Livia illuminates an entire parchment page with the fragrant new ink!',
        },
      },
    ],
  },
  camila: {
    npcId: 'camila',
    secretFavorites: ['crop_wall_strawberry', 'food_maca_mel', 'food_peixe_grelhado'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Ritmo da Academia', en: 'Ch. I — Rhythm of the Gym' },
        body: {
          'pt-BR':
            'Camila equilibra o entusiasmo explosivo de Mestre Bruto com treinos precisos de postura, respiração e resistência para os exploradores do vale.',
          en: 'Camila balances Master Bruto’s booming intensity with disciplined posture, breathing, and stamina drills for valley explorers.',
        },
        connectionTag: { 'pt-BR': 'Academia Ferro & Vigor', en: 'Iron & Vigor Gym' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Nutrição de Campeã', en: 'Ch. II — Champion Nutrition' },
        body: {
          'pt-BR':
            'Antes de morar em Cinzaverde, Camila venceu maratonas na capital e hoje troca receitas energéticas com Dona Clara e a Enfermeira Josélia.',
          en: 'Before moving to Cinzaverde, Camila won capital marathons and now swaps nutritious meal plans with Dona Clara and Nurse Josélia.',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Corridas sob a Neblina', en: 'Ch. III — Fog-Trail Sprints' },
        body: {
          'pt-BR':
            'Camila admite que correr pela Estrada da Pedreira ao amanhecer a ajudou a superar uma lesão antiga que quase encerrou sua carreira.',
          en: 'Camila confides that dawn sprints along Quarry Road helped her recover from an old injury that nearly ended her athletic career.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Parceiros de Treino', en: 'Ch. IV — Training Partners' },
        body: {
          'pt-BR':
            'Para Camila, sua disciplina na lavoura e nas Minas prova que a verdadeira força nasce da constância de cada manhã.',
          en: 'To Camila, your dedication across fields and Mines proves true strength is forged through daily perseverance.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_camila_2',
        npcId: 'camila',
        minHearts: 2,
        title: { 'pt-BR': 'Lanche Pós-Treino', en: 'Post-Workout Fuel' },
        description: {
          'pt-BR': 'Traga 3 Morangos de Muro fresquinhos para o shake energético da Camila.',
          en: 'Bring 3 fresh Wall-Strawberries for Camila’s post-workout energy smoothie.',
        },
        requiredItemId: 'crop_wall_strawberry',
        requiredQty: 3,
        rewardGold: 360,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Camila prepara uma jarra vibrante e agradece com um sorriso radiante!',
          en: 'Camila blends a ruby smoothie and beams with gratitude!',
        },
      },
    ],
  },
  mateus: {
    npcId: 'mateus',
    secretFavorites: ['fish_cavala_mar', 'food_peixe_grelhado', 'wood'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Carpinteiro do Cais', en: 'Ch. I — Shipwright of the Pier' },
        body: {
          'pt-BR':
            'Mateus conserta cascos de madeira salgados pela maré e conhece cada correnteza entre o Cais da Bruma e as ilhotas distantes.',
          en: 'Mateus repairs salt-worn wooden hulls and reads every current between Mist Pier and the distant sea islets.',
        },
        connectionTag: { 'pt-BR': 'Cais da Praia · Estaleiro', en: 'Beach Pier · Shipyard' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Planos com Engenheiro Marcos', en: 'Ch. II — Blueprints with Engineer Marcos' },
        body: {
          'pt-BR':
            'Em parceria com o Engenheiro Marcos e Seu Raimundo Moreira, Mateus projetou o Estaleiro do Rio para reconectar a fazenda ao mar.',
          en: 'Alongside Engineer Marcos and Raimundo Moreira, Mateus drafted the River Shipyard plans reconnecting the farm to the coast.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Marcos & Família Moreira', en: 'Link: Marcos & Moreira Family' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — O Farol Esquecido', en: 'Ch. III — The Forgotten Lighthouse' },
        body: {
          'pt-BR':
            'Mateus guarda uma bússola de latão herdada do pai, cujo ponteiro sempre treme na direção da Ilha da Neblina nas noites sem lua.',
          en: 'Mateus treasures his father’s brass compass—its needle trembles toward Mist Island on every moonless night.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Velas ao Vento', en: 'Ch. IV — Sails to the Wind' },
        body: {
          'pt-BR':
            'Com a vila prosperando, Mateus promete reservar o primeiro lugar no convés de seu novo veleiro para você.',
          en: 'With the valley thriving, Mateus promises to reserve the finest spot on his new sailboat’s deck for you.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_mateus_2',
        npcId: 'mateus',
        minHearts: 2,
        title: { 'pt-BR': 'Tábuas para o Casco', en: 'Planks for the Hull' },
        description: {
          'pt-BR': 'Traga 15 Madeiras resistentes para Mateus calafetar um barco do Cais.',
          en: 'Bring 15 sturdy Wood planks so Mateus can caulk a Pier skiff.',
        },
        requiredItemId: 'wood',
        requiredQty: 15,
        rewardGold: 260,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Mateus ajusta as tábuas com maestria: "Barco firme como rocha!"',
          en: 'Mateus fits every plank cleanly: "Seaworthy as granite!"',
        },
      },
    ],
  },
  tenorio: {
    npcId: 'tenorio',
    secretFavorites: ['food_clara_bread', 'crop_ash_fennel', 'food_cha_bruma'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Pastor da Capela Antiga', en: 'Ch. I — Shepherd of the Ancient Chapel' },
        body: {
          'pt-BR':
            'Padre Tenório conduz as missas da Igreja Católica de Cinzaverde com serenidade, respeitando o Pastor Jonas da Igreja Evangélica — cada comunidade mantendo seu próprio templo e tradições.',
          en: 'Father Tenório leads Catholic Chapel services with calm grace, respecting Pastor Jonas of the Evangelical Church—each congregation honoring its own distinct sanctuary.',
        },
        connectionTag: { 'pt-BR': 'Igreja Católica · Tradição', en: 'Catholic Church · Tradition' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — O Sino que Afasta a Bruma', en: 'Ch. II — The Mist-Bane Bell' },
        body: {
          'pt-BR':
            'Ele recorda que, há trinta anos, Alistair Vane ajudou a fundir o grande sino de bronze da torre para acalmar as noites assombradas do vale.',
          en: 'He recalls that thirty years ago Alistair Vane helped cast the tower’s great bronze bell to calm haunted nights across the valley.',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Caridade Silenciosa', en: 'Ch. III — Quiet Charity' },
        body: {
          'pt-BR':
            'Todas as semanas Padre Tenório distribui cestas de pão com Dona Clara e a Família Alencar, sem jamais aceitar elogios públicos.',
          en: 'Every week Father Tenório delivers bread baskets with Dona Clara and the Alencar Family, quietly declining any public praise.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Bênção das Colheitas', en: 'Ch. IV — Blessing of the Harvest' },
        body: {
          'pt-BR':
            'Padre Tenório vê em suas boas ações a prova viva de que a luz da bondade fortalece o corpo e protege toda Cinzaverde.',
          en: 'Father Tenório sees in your kindness living proof that goodness strengthens both body and spirit across Cinzaverde.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_tenorio_2',
        npcId: 'tenorio',
        minHearts: 2,
        title: { 'pt-BR': 'Erva-Doce para a Sacristia', en: 'Fennel for the Sacristy' },
        description: {
          'pt-BR': 'Traga 3 Ervas-Doce de Cinza para o chá reconfortante das vigílias da Capela.',
          en: 'Bring 3 Ash-Fennel bulbs for the Chapel’s comforting evening vigil tea.',
        },
        requiredItemId: 'crop_ash_fennel',
        requiredQty: 3,
        rewardGold: 290,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Padre Tenório agradece com uma bênção calorosa para sua lavoura!',
          en: 'Father Tenório offers a warm blessing over your fields!',
        },
      },
    ],
  },
  maria_helena: {
    npcId: 'maria_helena',
    secretFavorites: ['flower_lavanda_cinza', 'flower_rosa_noturna', 'flower_lirio_bruma'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — A Zeladora dos Lírios... e do Cheirinho', en: 'Ch. I — Lily Keeper... & Peculiar Scent' },
        body: {
          'pt-BR':
            'Beata Maria Helena jamais falta a uma missa na Igreja Católica (e nunca põe os pés na Igreja Evangélica!). É famosa na vila por detestar banhos e defender que um galhinho de alecrim no bolso resolve tudo.',
          en: 'Devout Maria Helena never misses Catholic Mass (and would never set foot in the Evangelical Church!). She is infamous across town for hating baths, swearing a pocket sprig of rosemary does the job.',
        },
        connectionTag: { 'pt-BR': 'Igreja Católica · Aversão a Banho', en: 'Catholic Church · Bath-Averse' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — A Teoria da Friagem nos Ossos', en: 'Ch. II — The Bone-Chill Theory' },
        body: {
          'pt-BR':
            'Convicta de que "água demais enfraquece a alma e tira a proteção natural da pele", Maria Helena guarda saquinhos de naftalina e lavanda seca no xale — anunciando sua chegada na Praça antes mesmo de virar a esquina!',
          en: 'Convinced that "too much water weakens the soul and washes away natural skin armor," Maria Helena stuffs mothballs and dried lavender in her shawl—announcing her arrival in the Square blocks away!',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Memória Enciclopédica do Vale', en: 'Ch. III — Living Encyclopedia of the Valley' },
        body: {
          'pt-BR':
            'Apesar das tossidinhas discretas dos vizinhos, ninguém conhece Cinzaverde melhor que ela: Maria Helena lembra onde Alistair Vane escondeu pistas das 12 Cartas e nunca falha em ajudar quem precisa.',
          en: 'Despite neighbors’ polite coughs, nobody knows Cinzaverde better: Maria Helena remembers every spot where Alistair Vane hid Card clues and never fails a friend in need.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Buquê de Ervas (Zero Sabão!)', en: 'Ch. IV — Bouquet of Herbs (Zero Soap!)' },
        body: {
          'pt-BR':
            'Maria Helena te adota como netinho(a) honorário(a), presenteando receitas de sachês aromáticos — "com Lavanda Cinza e Rosa Noturna, querido(a), quem precisa de chuveiro?!"',
          en: 'Maria Helena adopts you as her honorary grandchild, sharing sachet recipes—"with Ash Lavender and Night Rose, dearie, who even needs a shower?!"',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_maria_helena_2',
        npcId: 'maria_helena',
        minHearts: 2,
        title: { 'pt-BR': 'Sachês que Dispensam Banho', en: 'No-Bath Herb Sachets' },
        description: {
          'pt-BR': 'Traga 2 Lavandas Cinzentas para Beata Maria Helena renovar o perfume "natural" do seu xale.',
          en: 'Bring 2 Ash Lavenders so Maria Helena can refresh her shawl’s "all-natural" bouquet.',
        },
        requiredItemId: 'flower_lavanda_cinza',
        requiredQty: 2,
        rewardGold: 260,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Maria Helena respira fundo feliz: "Aah! Com essa lavanda, fico dispensada de banho até o inverno!"',
          en: 'Maria Helena inhales blissfully: "Aah! With this lavender I can skip bathing clear through winter!"',
        },
      },
    ],
  },
  bruto: {
    npcId: 'bruto',
    secretFavorites: ['food_peixe_grelhado', 'proc_artisan_cheese', 'food_clara_bread'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Bigode de Aço', en: 'Ch. I — Mustache of Steel' },
        body: {
          'pt-BR':
            'Mestre Bruto Valente fundou a Academia Ferro & Vigor para preparar fazendeiros e mineradores contra os monstros das profundezas.',
          en: 'Master Bruto Valente founded Iron & Vigor Gym to condition farmers and miners against deep cavern foes.',
        },
        connectionTag: { 'pt-BR': 'Academia Ferro & Vigor', en: 'Iron & Vigor Gym' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Coração Gigante', en: 'Ch. II — Gentle Giant' },
        body: {
          'pt-BR':
            'Apesar da voz de trovão, Bruto treina gratuitamente o jovem Cauã Ferraz e carrega sacas pesadas de farinha para Dona Clara toda semana.',
          en: 'Despite his booming voice, Bruto coaches young Cauã Ferraz for free and hauls heavy flour sacks for Dona Clara every week.',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — O Campeão do Levantamento', en: 'Ch. III — Former Strongman Champion' },
        body: {
          'pt-BR':
            'Bruto mostra seu cinturão antigo de circo clássico e conta que trocou os palcos da capital pela paz das montanhas de Cinzaverde.',
          en: 'Bruto shows off his vintage strongman belt and recalls trading capital spotlights for Cinzaverde’s mountain air.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Lenda do Vigor', en: 'Ch. IV — Legend of Vigor' },
        body: {
          'pt-BR':
            'Bruto declara que seu braço firme na picareta e na enxada já rivaliza com os maiores atletas que ele já treinou!',
          en: 'Bruto declares your steady swing with hoe and pickaxe now rivals the greatest champions he has ever trained!',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_bruto_2',
        npcId: 'bruto',
        minHearts: 2,
        title: { 'pt-BR': 'Proteína de Ferro', en: 'Iron-Grade Protein' },
        description: {
          'pt-BR': 'Entregue 1 Peixe Grelhado para reforçar o almoço pós-treino do Mestre Bruto.',
          en: 'Deliver 1 Grilled Fish to power Master Bruto’s post-lift lunch.',
        },
        requiredItemId: 'food_peixe_grelhado',
        requiredQty: 1,
        rewardGold: 290,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Bruto flexiona o bíceps satisfeito: "ISSO SIM É COMBUSTÍVEL DE CAMPEÃO!!"',
          en: 'Bruto flexes proudly: "NOW THAT IS CHAMPION FUEL!!"',
        },
      },
    ],
  },
  lucas: {
    npcId: 'lucas',
    secretFavorites: ['crop_mist_turnip', 'proc_golden_flour', 'food_maca_mel'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Balcão da Vento-Sul', en: 'Ch. I — South-Wind Counter' },
        body: {
          'pt-BR':
            'Lucas Vento-Sul mantém a Loja Geral abastecida com sementes, ferramentas e mochilas, sempre calculando margens de lucro com olhar atento.',
          en: 'Lucas South-Wind keeps the General Store stocked with seeds, tools, and backpacks, always calculating margins with a sharp eye.',
        },
        connectionTag: { 'pt-BR': 'Loja Geral · Praça Central', en: 'General Store · Central Square' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Entregas fora de Hora', en: 'Ch. II — After-Hours Shipments' },
        body: {
          'pt-BR':
            'Quando perguntado por que suas luzes ficam acesas depois das 21h, Lucas desconversa rápido falando de "inventário de sementes".',
          en: 'Asked why his storeroom lamps burn past 9 PM, Lucas quickly changes the subject to "routine seed inventory."',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Ambição Comercial', en: 'Ch. III — Merchant Ambition' },
        body: {
          'pt-BR':
            'Lucas confidencia sonhar em transformar a Loja Geral no maior empório do vale — custe o que custar e venham de onde vierem os investimentos.',
          en: 'Lucas confides his dream of turning the General Store into the valley’s premier emporium—whatever connections it takes.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Parceiro de Ouro', en: 'Ch. IV — Golden Partner' },
        body: {
          'pt-BR':
            'Com suas safras movimentando a Praça Central, Lucas reconhece que você é o verdadeiro motor econômico de Cinzaverde.',
          en: 'With your harvests energizing Central Square, Lucas acknowledges you as the true economic engine of Cinzaverde.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_lucas_2',
        npcId: 'lucas',
        minHearts: 2,
        title: { 'pt-BR': 'Vitrine de Nabos Frescos', en: 'Fresh Turnip Display' },
        description: {
          'pt-BR': 'Traga 4 Nabos da Bruma para Lucas montar a vitrine especial da Loja Geral.',
          en: 'Bring 4 Mist-Turnips so Lucas can stock his General Store feature window.',
        },
        requiredItemId: 'crop_mist_turnip',
        requiredQty: 4,
        rewardGold: 270,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Lucas organiza os nabos brilhantes na vitrine e já atrai fregueses!',
          en: 'Lucas arranges the glowing turnips in the window and draws customers immediately!',
        },
      },
    ],
  },
  rafael: {
    npcId: 'rafael',
    secretFavorites: ['wood', 'marble_block', 'food_clara_bread'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Cheiro de Serragem', en: 'Ch. I — Scent of Sawdust' },
        body: {
          'pt-BR':
            'Rafael Lenha-Forte entalha móveis rústicos, estantes e berços de carvalho na Marcenaria da Praça, seguindo os ensinamentos de Seu Otávio Alencar.',
          en: 'Rafael Strong-Wood carves rustic furniture, bookshelves, and oak cribs at his Square workshop, honoring lessons from Otávio Alencar.',
        },
        connectionTag: { 'pt-BR': 'Marcenaria · Ligação: Otávio Alencar', en: 'Carpentry · Link: Otávio Alencar' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — A Madeira que Canta', en: 'Ch. II — Wood That Sings' },
        body: {
          'pt-BR':
            'Rafael explica que cada árvore plantada na Fazenda tem um veio único — e por isso respeita quem refloresta o vale em vez de só derrubar.',
          en: 'Rafael explains every tree grown on your Farm holds a unique grain—deeply respecting farmers who replant rather than clear-cut.',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Parceria com Engenheiro Marcos', en: 'Ch. III — Partnering with Marcos' },
        body: {
          'pt-BR':
            'Rafael e Engenheiro Marcos juntam projetos de marcenaria fina e alvenaria para reformar as casas e oficinas de Cinzaverde.',
          en: 'Rafael and Engineer Marcos combine fine joinery with stonework to restore homes and workshops across Cinzaverde.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Lar Sob Medida', en: 'Ch. IV — Handcrafted Home' },
        body: {
          'pt-BR':
            'Ver seus móveis decorando a sua Casa em Raiz-Funda é o maior orgulho da carreira de Rafael.',
          en: 'Seeing his handcrafted furniture warm your Deep-Root Farmhouse is the proudest highlight of Rafael’s career.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_rafael_2',
        npcId: 'rafael',
        minHearts: 2,
        title: { 'pt-BR': 'Carvalho para Escultura', en: 'Carving Timber' },
        description: {
          'pt-BR': 'Entregue 15 Madeiras selecionadas para Rafael finalizar um aparador sob encomenda.',
          en: 'Deliver 15 selected Wood planks so Rafael can finish a custom sideboard.',
        },
        requiredItemId: 'wood',
        requiredQty: 15,
        rewardGold: 260,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Rafael passa a mão nos veios da madeira: "Perfeita! Vai durar cem anos!"',
          en: 'Rafael inspects the grain admiringly: "Flawless! This will last a century!"',
        },
      },
    ],
  },
  beatriz: {
    npcId: 'beatriz',
    secretFavorites: ['food_strawberry_jam', 'flower_rosa_noturna', 'crop_ash_fennel'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Agulha de Ouro', en: 'Ch. I — Golden Needle' },
        body: {
          'pt-BR':
            'Beatriz transforma lã da fazenda e pétalas silvestres em casacos, capas e vestidos dignos das vitrines mais elegantes da capital.',
          en: 'Beatriz transforms farm wool and wild petals into coats, cloaks, and gowns worthy of the capital’s finest boutiques.',
        },
        connectionTag: { 'pt-BR': 'Alfaiataria · Ligação: Valentin & Samira', en: 'Tailor · Link: Valentin & Samira' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Corantes da Neblina', en: 'Ch. II — Mist-Bloom Dyes' },
        body: {
          'pt-BR':
            'Ao lado de Valentin e Samira, Beatriz descobriu como extrair tons esmeralda e rubi das flores raras sem agredir os tecidos.',
          en: 'With Valentin and Samira, Beatriz perfected extracting emerald and ruby dyes from valley blooms without harming silk.',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Costuras de Família', en: 'Ch. III — Family Stitches' },
        body: {
          'pt-BR':
            'Beatriz herdou a máquina de costura da avó e guarda num caderno os moldes do lendário sobretudo verde que Alistair Vane usava.',
          en: 'Beatriz inherited her grandmother’s sewing machine and still keeps the original pattern for Alistair Vane’s green overcoat.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Coleção Cinzaverde', en: 'Ch. IV — The Cinzaverde Collection' },
        body: {
          'pt-BR':
            'Inspirada pela sua elegância e história no vale, Beatriz batizou sua nova linha de alta-costura em homenagem à Fazenda Raiz-Funda.',
          en: 'Inspired by your story and grace, Beatriz named her signature seasonal couture line after Deep-Root Farm.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_beatriz_2',
        npcId: 'beatriz',
        minHearts: 2,
        title: { 'pt-BR': 'Tintura de Rosa Noturna', en: 'Night-Rose Dye' },
        description: {
          'pt-BR': 'Traga 2 Rosas Noturnas para Beatriz criar um pigmento veludo exclusivo.',
          en: 'Bring 2 Night Roses so Beatriz can blend an exclusive velvet dye.',
        },
        requiredItemId: 'flower_rosa_noturna',
        requiredQty: 2,
        rewardGold: 290,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Beatriz suspira encantada com o brilho carmesim das pétalas!',
          en: 'Beatriz gasps with delight at the velvet crimson petals!',
        },
      },
    ],
  },
  sofia: {
    npcId: 'sofia',
    secretFavorites: ['fish_salmao_real', 'fish_cavala_mar', 'crop_wall_strawberry'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Brisa do Cais da Bruma', en: 'Ch. I — Breeze of Mist Pier' },
        body: {
          'pt-BR':
            'Sofia administra a barraca de pesca no Cais e consegue prever a maré apenas observando o voo das gaivotas sobre a baía.',
          en: 'Sofia runs the Pier fishing stall and reads incoming tides simply by watching seagulls wheel above the bay.',
        },
        connectionTag: { 'pt-BR': 'Cais da Praia · Álbum de Pesca', en: 'Beach Pier · Fishing Album' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Os 8 Tesouros das Águas', en: 'Ch. II — The 8 Water Treasures' },
        body: {
          'pt-BR':
            'Com Tainá Moreira, Sofia mapeou as 8 espécies de peixes entre o Rio da Fazenda, o Pântano Sombrio e as ondas do Oceano.',
          en: 'With Tainá Moreira, Sofia mapped all 8 fish species across the Farm River, Dark Swamp, and Ocean waves.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Família Moreira', en: 'Link: Moreira Family' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — A Isca da Tempestade', en: 'Ch. III — The Storm Lure' },
        body: {
          'pt-BR':
            'Sofia revela que pescar sob chuva ou neblina atrai cardumes raros que quase ninguém tem paciência para esperar.',
          en: 'Sofia reveals that casting during rain or fog draws rare shoals few anglers have the patience to await.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Mestra das Marés', en: 'Ch. IV — Master of the Tides' },
        body: {
          'pt-BR':
            'Sofia guarda sempre um banquinho ao lado do seu no trapiche para celebrar cada peixe lendário fisgado por você.',
          en: 'Sofia always keeps a stool beside hers on the wooden pier to celebrate every legendary fish you reel in.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_sofia_2',
        npcId: 'sofia',
        minHearts: 2,
        title: { 'pt-BR': 'Cavala para o Diário Marinho', en: 'Mackerel for the Sea Log' },
        description: {
          'pt-BR': 'Fisgue e entregue 1 Cavala do Mar para Sofia registrar o tamanho recorde da temporada.',
          en: 'Catch and deliver 1 Sea Mackerel so Sofia can log the season’s record catch.',
        },
        requiredItemId: 'fish_cavala_mar',
        requiredQty: 1,
        rewardGold: 290,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Sofia aplaude empolgada: "Escamas prateadas de primeiro nível!"',
          en: 'Sofia cheers brightly: "First-rate silver scales!"',
        },
      },
    ],
  },
  arthur: {
    npcId: 'arthur',
    secretFavorites: ['relic_fossil_bruma', 'crop_ash_fennel', 'food_cha_bruma'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Historiador das Sombras', en: 'Ch. I — Historian of Shadows' },
        body: {
          'pt-BR':
            'Arthur cataloga relíquias para o Museu de Cinzaverde e troca anotações acadêmicas com o Dr. Zenon Arquimedes e Mônica Vasconcelos.',
          en: 'Arthur catalogs relics for the Cinzaverde Museum and trades scholarly notes with Dr. Zenon Arquimedes and Mônica Vasconcelos.',
        },
        connectionTag: { 'pt-BR': 'Museu · Ligação: Dr. Zenon Arquimedes', en: 'Museum · Link: Dr. Zenon Arquimedes' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — Páginas Rasgadas', en: 'Ch. II — Torn Pages' },
        body: {
          'pt-BR':
            'Nos arquivos noturnos, Arthur parece fascinado demais por símbolos antigos gravados sob o bueiro da Praça — mas desconversa quando alguém se aproxima.',
          en: 'During late archive hours, Arthur lingers suspiciously over glyphs carved beneath the Square manhole—changing topics whenever approached.',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — O Preço do Conhecimento', en: 'Ch. III — The Price of Knowledge' },
        body: {
          'pt-BR':
            'Arthur admite em voz baixa que certos segredos das Catacumbas cobram um preço alto de quem ousa abri-los sem preparo.',
          en: 'Arthur quietly admits certain Catacomb secrets exact a steep toll from anyone bold enough to unlock them.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Crônica Inacabada', en: 'Ch. IV — Unfinished Chronicle' },
        body: {
          'pt-BR':
            'Apesar de seus segredos, Arthur reconhece que sua coragem ao restaurar o Museu preservou a verdadeira memória de Cinzaverde.',
          en: 'Despite his guarded secrets, Arthur acknowledges your work restoring the Museum preserved Cinzaverde’s true memory.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_arthur_2',
        npcId: 'arthur',
        minHearts: 2,
        title: { 'pt-BR': 'Chá para Vigília de Estudo', en: 'Tea for Late Research' },
        description: {
          'pt-BR': 'Traga 1 Chá da Bruma para Arthur manter o foco ao traduzir runas antigas.',
          en: 'Bring 1 Mist Tea so Arthur stays sharp while translating ancient runes.',
        },
        requiredItemId: 'food_cha_bruma',
        requiredQty: 1,
        rewardGold: 290,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Arthur sorri discretamente: "Exatamente o estímulo que meus manuscritos pediam."',
          en: 'Arthur gives a quiet nod: "Precisely what my midnight translations needed."',
        },
      },
    ],
  },
  valentin: {
    npcId: 'valentin',
    secretFavorites: ['flower_rosa_noturna', 'flower_mist_lotus', 'food_royal_mead'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — Pincel & Seda', en: 'Ch. I — Brush & Silk' },
        body: {
          'pt-BR':
            'Valentin transformou o Ateliê da Praça em um refúgio de cores vibrantes, retratos expressivos e conversas inspiradoras com Samira e Beatriz.',
          en: 'Valentin turned the Square Atelier into a haven of bold pigments, expressive portraits, and lively salons with Samira and Beatriz.',
        },
        connectionTag: { 'pt-BR': 'Ateliê · Ligação: Samira & Beatriz', en: 'Atelier · Link: Samira & Beatriz' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 4,
        title: { 'pt-BR': 'Cap. II — A Luz das 4 Estações', en: 'Ch. II — Light of the 4 Seasons' },
        body: {
          'pt-BR':
            'Valentin pinta a mesma paisagem da Fazenda Raiz-Funda na Primavera, Verão, Outono e Inverno, encantado pela névoa esmeralda que nunca se repete.',
          en: 'Valentin paints the same view of Deep-Root Farm across Spring, Summer, Autumn, and Winter, captivated by mist that never looks identical twice.',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Galeria Esquecida', en: 'Ch. III — Forgotten Gallery' },
        body: {
          'pt-BR':
            'Ele confessa ter deixado as galerias esnobes da capital porque lá ninguém olhava de verdade para as pessoas — diferente de Cinzaverde.',
          en: 'He confides leaving snobbish capital galleries because nobody truly saw the people inside the frames—unlike here in Cinzaverde.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Obra-Prima Viva', en: 'Ch. IV — Living Masterpiece' },
        body: {
          'pt-BR':
            'Valentin guarda sua tela favorita no cavalete: um retrato luminoso da sua vida nova florescendo no vale.',
          en: 'Valentin keeps his favorite canvas on the easel: a radiant portrait of your new life blooming across the valley.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_valentin_2',
        npcId: 'valentin',
        minHearts: 2,
        title: { 'pt-BR': 'Lótus para Pigmento Raro', en: 'Lotus for Rare Pigment' },
        description: {
          'pt-BR': 'Traga 1 Lótus da Bruma para Valentin moer o azul luminoso de sua nova tela.',
          en: 'Bring 1 Mist Lotus so Valentin can grind luminous blue pigment for his new canvas.',
        },
        requiredItemId: 'flower_mist_lotus',
        requiredQty: 1,
        rewardGold: 320,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Valentin ergue o pincel radiante: "Magnifique! Esta cor parece respirar!"',
          en: 'Valentin raises his brush beaming: "Magnifique! This color practically breathes!"',
        },
      },
    ],
  },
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
    'Ensina João Pedro, Bia e Matheus Henrique com carinho e acredita que a educação dissipa qualquer medo da Bruma.',
    'Teaches João Pedro, Bia, and Matheus Henrique with patience and believes curiosity dispels every fear of the Mist.'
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
  pedrinho_vasconcelos: {
    npcId: 'pedrinho_vasconcelos',
    secretFavorites: ['forage_apple', 'food_maca_mel', 'food_torta_frutas'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: {
          'pt-BR': 'Cap. I — O Garoto dos Recordes de Cinzaverde',
          en: 'Ch. I — Cinzaverde’s High-Score Kid',
        },
        body: {
          'pt-BR':
            'João Pedro Vasconcelos tem 8 anos, é filho de Vitor e Mônica e irmão caçula da escritora Isabela. Assim que acaba a lição da Professora Ester, dispara direto para o Fliperama Pixel & Vapor para desafiar seu melhor amigo e maior rival: Samuel Fernandes!',
          en: 'João Pedro Vasconcelos is 8 years old, son of Vitor and Mônica and younger brother of novelist Isabela. The second Teacher Ester’s homework is done, he bolts straight to Pixel & Steam Arcade to challenge his best friend and fiercest rival: Samuel Fernandes!',
        },
        connectionTag: {
          'pt-BR': 'Fliperama · Melhor Amigo e Rival de Samuel',
          en: 'Arcade · Samuel’s Best Friend & Rival',
        },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 3,
        title: {
          'pt-BR': 'Cap. II — A Lista Secreta das Cartas do Fliperama',
          en: 'Ch. II — The Secret Arcade Card List',
        },
        body: {
          'pt-BR':
            'João Pedro guarda num caderninho amassado a pontuação exata que destrava cada carta secreta do Fliperama: 250 na Chuva de Meteoros, 150 na Cobra da Bruma, 300 no Quebra-Blocos Arcano, 160 na Pesca Relâmpago, 240 na Corrida de Carroças, 100 na Memória das Runas e 3 pelúcias únicas na Garra de Esferas!',
          en: 'João Pedro keeps a crumpled notebook listing the exact score that unlocks each secret Arcade card: 250 in Meteor Shower, 150 in Mist Serpent, 300 in Arcane Breakout, 160 in Lightning Fishing, 240 in Wagon Rush, 100 in Rune Memory, and 3 unique plushies from the Claw Machine!',
        },
        connectionTag: {
          'pt-BR': 'Segredos das 7 Máquinas do Fliperama',
          en: 'Secrets of All 7 Arcade Cabinets',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 6,
        title: {
          'pt-BR': 'Cap. III — O Duelo da Máquina de Garra',
          en: 'Ch. III — The Claw Machine Duel',
        },
        body: {
          'pt-BR':
            'Embora provoque Samuel o dia inteiro chamando o recorde dele de "sorte de principiante", João Pedro admite em segredo que foi Samuel quem lhe ensinou a segurar o manche sem tremer e a dividir fichas quando a mesada acaba.',
          en: 'Though he teases Samuel all afternoon calling his scores "beginner’s luck", João Pedro secretly admits it was Samuel who taught him steady joystick control—and who splits coins with him whenever his allowance runs out.',
        },
        connectionTag: {
          'pt-BR': 'Ligação: Samuel Fernandes & Bruno do Fliperama',
          en: 'Link: Samuel Fernandes & Arcade Bruno',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: {
          'pt-BR': 'Cap. IV — Trio dos Campeões Pixel & Vapor',
          en: 'Ch. IV — Pixel & Steam Champions Trio',
        },
        body: {
          'pt-BR':
            'João Pedro desenha um troféu de papelão com três nomes — ele, Samuel e você — e cola perto do balcão de prêmios. Ele promete que quando crescer vai construir o maior fliperama da região com uma fazenda de lanches ao lado!',
          en: 'João Pedro crafts a cardboard trophy with three names—himself, Samuel, and you—and tapes it near the prize counter. He vows that when he grows up he will build the biggest arcade in the region right next to a snack farm!',
        },
        connectionTag: {
          'pt-BR': 'Rivalidade Lendária · Arc Completa',
          en: 'Legendary Rivalry · Arc Complete',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_pedrinho_2',
        npcId: 'pedrinho_vasconcelos',
        minHearts: 2,
        title: {
          'pt-BR': 'Lanche de Fliperama do João Pedro',
          en: 'João Pedro’s Arcade Snack',
        },
        description: {
          'pt-BR': 'Traga 2 Maçãs Silvestres para o João Pedro manter o reflexo afiado na disputa contra o Samuel.',
          en: 'Bring 2 Wild Apples so João Pedro keeps his reflexes sharp in his duel against Samuel.',
        },
        requiredItemId: 'forage_apple',
        requiredQty: 2,
        rewardGold: 150,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'João Pedro morde a maçã e pisca: "Dica de campeão: 250 pts na Chuva de Meteoros e 150 na Cobra da Bruma dão cartas secretas!"',
          en: 'João Pedro crunches the apple and winks: "Champ tip: 250 pts in Meteor Shower and 150 in Mist Serpent unlock secret cards!"',
        },
      },
      {
        id: 'quest_pedrinho_4',
        npcId: 'pedrinho_vasconcelos',
        minHearts: 4,
        title: {
          'pt-BR': 'Energia Doce para o Quebra-Blocos',
          en: 'Sweet Fuel for Arcane Breakout',
        },
        description: {
          'pt-BR': 'Entregue 1 Maçã Caramelizada com Mel para o João Pedro tentar bater os 300 pontos no Quebra-Blocos Arcano.',
          en: 'Deliver 1 Honeyed Apple so João Pedro can attempt 300 points in Arcane Breakout.',
        },
        requiredItemId: 'food_maca_mel',
        requiredQty: 1,
        rewardGold: 260,
        rewardItemId: 'pirulito',
        rewardItemQty: 1,
        completionNote: {
          'pt-BR': 'João Pedro comemora e divide um pirulito colorido com você! "Se bater 300 no Quebra-Blocos e 240 na Corrida de Carroças, o Samuel vai ficar de queixo caído!"',
          en: 'João Pedro cheers and shares a colorful lollipop with you! "Beat 300 in Breakout and 240 in Wagon Rush and Samuel’s jaw will hit the floor!"',
        },
      },
      {
        id: 'quest_pedrinho_6',
        npcId: 'pedrinho_vasconcelos',
        minHearts: 6,
        title: {
          'pt-BR': 'Festa dos Campeões do Pixel & Vapor',
          en: 'Pixel & Steam Champions Feast',
        },
        description: {
          'pt-BR': 'Traga 1 Torta de Frutas para comemorar a amizade e a rivalidade entre João Pedro, Samuel e você.',
          en: 'Bring 1 Fruit Pie to celebrate the friendship and arcade rivalry between João Pedro, Samuel, and you.',
        },
        requiredItemId: 'food_torta_frutas',
        requiredQty: 1,
        rewardGold: 420,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'João Pedro escreve seu nome no topo do caderninho de campeões do Fliperama: "Você entrou oficialmente no nosso time!"',
          en: 'João Pedro writes your name at the top of his Arcade champions notebook: "You’re officially on our squad!"',
        },
      },
    ],
  },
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
  samuel_fernandes: {
    npcId: 'samuel_fernandes',
    secretFavorites: ['food_maca_mel', 'food_torta_frutas', 'crop_wall_strawberry'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: {
          'pt-BR': 'Cap. I — O Veterano de 13 Anos do Pixel & Vapor',
          en: 'Ch. I — The 13-Year-Old Veteran of Pixel & Steam',
        },
        body: {
          'pt-BR':
            'Samuel Fernandes é o filho mais velho de Rildo e da Enfermeira Josélia, e irmão mais velho de Matheus Henrique. Conhecido no Fliperama Pixel & Vapor como "Rei das Fichas", vive disputando cada máquina ponto a ponto com seu melhor amigo e rival João Pedro Vasconcelos.',
          en: 'Samuel Fernandes is the eldest son of Rildo and Nurse Josélia, and older brother of Matheus Henrique. Known inside Pixel & Steam Arcade as the "Token King", he battles cabinet by cabinet against his best friend and rival João Pedro Vasconcelos.',
        },
        connectionTag: {
          'pt-BR': 'Família Fernandes · Rival de João Pedro',
          en: 'Fernandes Family · João Pedro’s Rival',
        },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 3,
        title: {
          'pt-BR': 'Cap. II — Estratégias das 7 Máquinas',
          en: 'Ch. II — Blueprint for All 7 Cabinets',
        },
        body: {
          'pt-BR':
            'Samuel decorou os padrões de cada gabinete do Fliperama e gosta de provocar quem chega perto: "Quer as cartas exclusivas daqui? Faz 250 na Chuva de Meteoros, 150 na Cobra da Bruma, 300 no Quebra-Blocos, 160 na Pesca Relâmpago, 240 na Corrida de Carroças, 100 na Memória das Runas e puxa 3 pelúcias diferentes na Garra!"',
          en: 'Samuel memorized the patterns of every cabinet and loves teasing challengers: "Want the exclusive Arcade cards? Hit 250 in Meteor Shower, 150 in Mist Serpent, 300 in Breakout, 160 in Lightning Fishing, 240 in Wagon Rush, 100 in Rune Memory, and pull 3 unique plushies from the Claw!"',
        },
        connectionTag: {
          'pt-BR': 'Dicas Oficiais · Cartas #17 a #23',
          en: 'Official Tips · Cards #17 to #23',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 6,
        title: {
          'pt-BR': 'Cap. III — Irmão Mais Velho de Coração Gigante',
          en: 'Ch. III — Big Brother with a Giant Heart',
        },
        body: {
          'pt-BR':
            'Apesar da pose de campeão invencível no Fliperama, Samuel confessa que ajuda o pai Rildo nos testes de computador e passa noites ajudando o caçula Matheus Henrique a recortar bandeiras de papel para o caderno de geografia.',
          en: 'Despite his unbeatable arcade-champ swagger, Samuel confides that he helps his dad Rildo test computer lessons and spends evenings helping little brother Matheus Henrique cut paper flags for his geography notebook.',
        },
        connectionTag: {
          'pt-BR': 'Ligação: Rildo, Josélia & Matheus Henrique',
          en: 'Link: Rildo, Josélia & Matheus Henrique',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: {
          'pt-BR': 'Cap. IV — O Desafio Supremo da Amizade',
          en: 'Ch. IV — The Ultimate Friendship Challenge',
        },
        body: {
          'pt-BR':
            'Samuel reconhece que ter um rival à altura — primeiro João Pedro, e agora você — tornou o Fliperama muito mais divertido. Ele promete nunca deixar uma máquina sem um recorde digno para vocês três quebrarem juntos!',
          en: 'Samuel admits that having worthy rivals—first João Pedro, and now you—made the Arcade ten times more fun. He vows to never leave a cabinet without a worthy high score for the three of you to chase together!',
        },
        connectionTag: {
          'pt-BR': 'Lenda do Fliperama · Arc Completa',
          en: 'Arcade Legend · Arc Complete',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_samuel_2',
        npcId: 'samuel_fernandes',
        minHearts: 2,
        title: {
          'pt-BR': 'Morangos da Maratona Retrô',
          en: 'Retro Marathon Strawberries',
        },
        description: {
          'pt-BR': 'Traga 2 Morangos de Muro para o Samuel dividir com o João Pedro durante a maratona de fliperama.',
          en: 'Bring 2 Wall Strawberries for Samuel to share with João Pedro during their arcade marathon.',
        },
        requiredItemId: 'crop_wall_strawberry',
        requiredQty: 2,
        rewardGold: 190,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Samuel dá um sorriso maroto: "Valeu! Agora tenta bater 160 na Pesca Relâmpago e 100 na Memória das Runas — duvido você conseguir antes de mim!"',
          en: 'Samuel grins cheekily: "Thanks! Now try beating 160 in Lightning Fishing and 100 in Rune Memory—bet you can’t do it before me!"',
        },
      },
      {
        id: 'quest_samuel_4',
        npcId: 'samuel_fernandes',
        minHearts: 4,
        title: {
          'pt-BR': 'Aposta da Maçã com Mel',
          en: 'Honeyed Apple Bet',
        },
        description: {
          'pt-BR': 'Entregue 1 Maçã Caramelizada com Mel para o Samuel pagar a aposta de uma partida épica contra João Pedro.',
          en: 'Deliver 1 Honeyed Apple so Samuel can settle a friendly arcade bet with João Pedro.',
        },
        requiredItemId: 'food_maca_mel',
        requiredQty: 1,
        rewardGold: 300,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Samuel ri alto: "Beleza, o João Pedro empatou meu recorde na Cobra da Bruma... mas só hoje! Vai lá pegar sua carta com 150 pontos!"',
          en: 'Samuel laughs out loud: "Fine, João Pedro tied my Mist Serpent score... just for today! Go claim your card at 150 points!"',
        },
      },
      {
        id: 'quest_samuel_6',
        npcId: 'samuel_fernandes',
        minHearts: 6,
        title: {
          'pt-BR': 'Torta dos Reis do Fliperama',
          en: 'Arcade Kings Pie',
        },
        description: {
          'pt-BR': 'Leve 1 Torta de Frutas para Samuel celebrar o campeonato do Pixel & Vapor com a família Fernandes e João Pedro.',
          en: 'Bring 1 Fruit Pie for Samuel to celebrate the Pixel & Steam tournament with the Fernandes family and João Pedro.',
        },
        requiredItemId: 'food_torta_frutas',
        requiredQty: 1,
        rewardGold: 480,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Samuel bate o punho no seu: "Ninguém segura nossa dupla—digo, nosso trio! Pixel & Vapor é nosso território!"',
          en: 'Samuel fist-bumps you: "Nobody stops our duo—I mean our trio! Pixel & Steam is our turf!"',
        },
      },
    ],
  },
  matheus_henrique: {
    npcId: 'matheus_henrique',
    secretFavorites: ['forage_apple', 'food_maca_mel', 'pirulito'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: {
          'pt-BR': 'Cap. I — O Pequeno Doutor Curioso',
          en: 'Ch. I — The Curious Little Doctor',
        },
        body: {
          'pt-BR':
            'Matheus Henrique Fernandes tem 7 anos, é filho caçula de Rildo e da Enfermeira Josélia e irmãozinho de Samuel. Anda sempre com um estetoscópio de brinquedo e um caderno colorido de geografia, sonhando em um dia trabalhar na Clínica ao lado da mãe e do tio Dr. Zenon Arquimedes.',
          en: 'Matheus Henrique Fernandes is 7 years old, youngest son of Rildo and Nurse Josélia and little brother of Samuel. He always carries a toy stethoscope and a colorful geography notebook, dreaming of one day working at the Clinic beside his mom and Uncle Dr. Zenon Arquimedes.',
        },
        connectionTag: {
          'pt-BR': 'Família Fernandes · Futuro Médico',
          en: 'Fernandes Family · Future Doctor',
        },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 3,
        title: {
          'pt-BR': 'Cap. II — O Atlas de 100 Países do Papai Rildo',
          en: 'Ch. II — Dad Rildo’s 100-Country Atlas',
        },
        body: {
          'pt-BR':
            'Nas noites de chuva, Rildo abre mapas do mundo no computador e ensina Matheus Henrique as cores das bandeiras e o continente de cada país. O menino decorou todos os 100 países e adora desafiar os amigos com seus quizzes valendo cartas secretas e pirulitos!',
          en: 'On rainy evenings, Rildo opens world maps on his computer and teaches Matheus Henrique every flag’s colors and continent. The boy memorized all 100 countries and loves challenging friends to quizzes for secret cards and lollipops!',
        },
        connectionTag: {
          'pt-BR': 'Minigames: Bandeiras & Continentes',
          en: 'Minigames: Flags & Continents',
        },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 6,
        title: {
          'pt-BR': 'Cap. III — Pedra, Papel e Tesoura na Sala de Espera',
          en: 'Ch. III — Rock, Paper, Scissors in the Waiting Room',
        },
        body: {
          'pt-BR':
            'Josélia conta que, sempre que alguma criança fica com medo de tomar vacina ou curativo na Clínica, Matheus Henrique inventa um campeonato relâmpago de Pedra, Papel e Tesoura até todo mundo cair na gargalhada. Dr. Zenon diz que isso vale mais que metade dos xaropes!',
          en: 'Josélia shares that whenever a kid feels nervous about bandages or checkups at the Clinic, Matheus Henrique sparks a lightning Rock, Paper, Scissors match until everyone is giggling. Dr. Zenon says that cures faster than half his syrups!',
        },
        connectionTag: {
          'pt-BR': 'Ligação: Clínica · Josélia & Dr. Zenon',
          en: 'Link: Clinic · Josélia & Dr. Zenon',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: {
          'pt-BR': 'Cap. IV — O Juramento do Médico Viajante',
          en: 'Ch. IV — Oath of the Traveling Doctor',
        },
        body: {
          'pt-BR':
            'Matheus Henrique revela seu maior sonho: crescer, virar médico de Cinzaverde e viajar pelos cinco continentes do seu atlas levando remédios, sorrisos e pirulitos coloridos para crianças do mundo inteiro — levando você como seu paciente VIP número um!',
          en: 'Matheus Henrique shares his biggest dream: growing up to become Cinzaverde’s doctor and traveling all five continents in his atlas bringing medicine, smiles, and colorful lollipops to kids everywhere—with you as his VIP patient number one!',
        },
        connectionTag: {
          'pt-BR': 'Vocação Brilhante · Arc Completa',
          en: 'Bright Calling · Arc Complete',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_matheus_henrique_2',
        npcId: 'matheus_henrique',
        minHearts: 2,
        title: {
          'pt-BR': 'Receita de Maçãs do Dr. Matheus',
          en: 'Dr. Matheus’s Apple Prescription',
        },
        description: {
          'pt-BR': 'Traga 2 Maçãs Silvestres para Matheus Henrique montar sua "cesta de vitaminas" na Clínica da mamãe Josélia.',
          en: 'Bring 2 Wild Apples so Matheus Henrique can build his "vitamin basket" at Mom Josélia’s Clinic.',
        },
        requiredItemId: 'forage_apple',
        requiredQty: 2,
        rewardGold: 160,
        rewardItemId: 'pirulito',
        rewardItemQty: 1,
        completionNote: {
          'pt-BR': 'Matheus Henrique carimba um desenho de coração na sua mão e entrega um pirulito! "Receita médica oficial: brincar de Quiz de Bandeiras comigo!"',
          en: 'Matheus Henrique stamps a little heart on your hand and hands over a lollipop! "Official doctor’s orders: play Flag Quiz with me!"',
        },
      },
      {
        id: 'quest_matheus_henrique_4',
        npcId: 'matheus_henrique',
        minHearts: 4,
        title: {
          'pt-BR': 'Lavanda Calmante para a Clínica',
          en: 'Calming Lavender for the Clinic',
        },
        description: {
          'pt-BR': 'Entregue 2 Lavandas Cinza para Matheus Henrique perfumar a mesa da mamãe Josélia e do Dr. Zenon.',
          en: 'Deliver 2 Gray Lavender stems so Matheus Henrique can freshen up Mom Josélia and Dr. Zenon’s desk.',
        },
        requiredItemId: 'flower_lavanda_cinza',
        requiredQty: 2,
        rewardGold: 270,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Matheus Henrique pula de alegria: "Ficou cheiroso demais! Sabia que se você vencer 10 rodadas nos meus 3 jogos ganha 3 Cartas Secretas diferentes?!"',
          en: 'Matheus Henrique hops with joy: "Smells amazing! Did you know winning 10 rounds in each of my 3 games awards 3 different Secret Cards?!"',
        },
      },
      {
        id: 'quest_matheus_henrique_6',
        npcId: 'matheus_henrique',
        minHearts: 6,
        title: {
          'pt-BR': 'Lanche do Atlas dos 5 Continentes',
          en: 'Five-Continents Atlas Treat',
        },
        description: {
          'pt-BR': 'Traga 1 Maçã Caramelizada com Mel para Matheus Henrique comemorar a conclusão do seu Caderno de 100 Bandeiras.',
          en: 'Bring 1 Honeyed Apple for Matheus Henrique to celebrate finishing his 100-Flag Notebook.',
        },
        requiredItemId: 'food_maca_mel',
        requiredQty: 1,
        rewardGold: 420,
        rewardSeals: 2,
        rewardItemId: 'pirulito',
        rewardItemQty: 2,
        completionNote: {
          'pt-BR': 'Matheus Henrique abraça seu caderno todo orgulhoso: "Obrigado, melhor amigo(a)! Quando eu abrir meu consultório, você nunca vai pagar consulta!"',
          en: 'Matheus Henrique hugs his notebook proudly: "Thank you, best friend! When I open my doctor’s office, your checkups are free forever!"',
        },
      },
    ],
  },
  heitor: {
    npcId: 'heitor',
    secretFavorites: ['relic_fossil_bruma', 'clandestine_relic', 'marble_block'],
    chapters: [
      {
        stage: 1,
        minHearts: 0,
        minDay: 1,
        title: { 'pt-BR': 'Cap. I — O Curador das Eras Esquecidas', en: 'Ch. I — Curator of Forgotten Ages' },
        body: {
          'pt-BR':
            'Prof. Heitor assumiu a curadoria do Museu de Cinzaverde após descobrir estratos de fósseis pré-bruma sob a Praça da Igreja. Ele passa os dias limpando vitrines, datando relíquias e aguardando escavações corajosas.',
          en: 'Prof. Heitor became curator of Cinzaverde Museum after uncovering pre-Mist fossil strata beneath Church Square. He spends his days tending display cases, dating relics, and awaiting brave excavators.',
        },
        connectionTag: { 'pt-BR': 'Museu de Cinzaverde · Arqueologia', en: 'Cinzaverde Museum · Archaeology' },
      },
      {
        stage: 2,
        minHearts: 2,
        minDay: 3,
        title: { 'pt-BR': 'Cap. II — O Esqueleto da Galeria Central', en: 'Ch. II — Skeleton of the Central Gallery' },
        body: {
          'pt-BR':
            'Heitor revela que o imenso fóssil no centro do Museu foi montado osso por osso com ajuda de Dona Tereza Ferraz e de seu avô, Alistair Vane, que insistia que a Bruma guarda uma civilização submersa.',
          en: 'Heitor reveals the towering fossil at the Museum center was assembled bone by bone with Dona Tereza Ferraz and your grandfather Alistair Vane, who insisted the Mist hides a sunken civilization.',
        },
        connectionTag: { 'pt-BR': 'Ligação: Alistair Vane & Dona Tereza', en: 'Link: Alistair Vane & Mrs. Tereza' },
      },
      {
        stage: 3,
        minHearts: 4,
        minDay: 7,
        title: { 'pt-BR': 'Cap. III — Símbolos nas Catacumbas', en: 'Ch. III — Glyphs of the Catacombs' },
        body: {
          'pt-BR':
            'Comparando relíquias trazidas das Minas e Catacumbas, Prof. Heitor confirma que o vale já foi um porto antigo antes do recuo das águas — e alerta que o Mercado Sombrio trafica peças que pertencem à história de Cinzaverde.',
          en: 'Comparing relics from the Mines and Catacombs, Prof. Heitor confirms the valley was once an ancient harbor before the waters receded—and warns that the Shadow Market trades pieces belonging to Cinzaverde’s heritage.',
        },
      },
      {
        stage: 4,
        minHearts: 6,
        minDay: 10,
        title: { 'pt-BR': 'Cap. IV — Guardião da Memória do Vale', en: 'Ch. IV — Keeper of the Valley’s Memory' },
        body: {
          'pt-BR':
            'Prof. Heitor dedica uma placa de bronze na galeria principal ao seu nome: graças às suas doações e descobertas, o Museu de Cinzaverde voltou a ser referência cultural para todo o reino.',
          en: 'Prof. Heitor dedicates a bronze plaque in the main hall in your honor: thanks to your donations and finds, Cinzaverde Museum stands once again as a cultural beacon across the realm.',
        },
      },
    ],
    secretQuests: [
      {
        id: 'quest_heitor_2',
        npcId: 'heitor',
        minHearts: 2,
        title: { 'pt-BR': 'Fóssil da Bruma para Datação', en: 'Mist Fossil for Dating' },
        description: {
          'pt-BR': 'Entregue 1 Fóssil da Bruma ao Prof. Heitor para concluir a linha do tempo geológica do Museu.',
          en: 'Deliver 1 Mist Fossil to Prof. Heitor to complete the Museum’s geological timeline.',
        },
        requiredItemId: 'relic_fossil_bruma',
        requiredQty: 1,
        rewardGold: 320,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Prof. Heitor ajusta os óculos emocionado: "Preservação impecável! Isso muda toda a datação do vale!"',
          en: 'Prof. Heitor adjusts his spectacles in awe: "Impeccable preservation! This rewrites the valley’s timeline!"',
        },
      },
      {
        id: 'quest_heitor_4',
        npcId: 'heitor',
        minHearts: 4,
        title: { 'pt-BR': 'Mármore para Pedestal Novo', en: 'Marble for a New Pedestal' },
        description: {
          'pt-BR': 'Traga 1 Bloco de Mármore da Pedreira para o Prof. Heitor restaurar a vitrine principal.',
          en: 'Bring 1 Marble Block from the Quarry so Prof. Heitor can restore the main display case.',
        },
        requiredItemId: 'marble_block',
        requiredQty: 1,
        rewardGold: 420,
        rewardSeals: 1,
        completionNote: {
          'pt-BR': 'Prof. Heitor agradece: "Com este mármore da Pedreira, nossas relíquias resistirão mais quinhentos anos!"',
          en: 'Prof. Heitor beams: "With Quarry marble like this, our relics will endure another five hundred years!"',
        },
      },
      {
        id: 'quest_heitor_6',
        npcId: 'heitor',
        minHearts: 6,
        title: { 'pt-BR': 'Relíquia Resgatada das Sombras', en: 'Relic Rescued from Shadows' },
        description: {
          'pt-BR': 'Entregue 1 Relíquia Clandestina ao Prof. Heitor para devolvê-la ao acervo público do Museu.',
          en: 'Deliver 1 Clandestine Relic to Prof. Heitor to return it to the Museum’s public collection.',
        },
        requiredItemId: 'clandestine_relic',
        requiredQty: 1,
        rewardGold: 620,
        rewardSeals: 2,
        completionNote: {
          'pt-BR': 'Prof. Heitor ergue a peça com reverência: "O lugar da história é sob a luz de todos, não escondida nos esgotos!"',
          en: 'Prof. Heitor lifts the piece with reverence: "History belongs in the light for all to see, never hidden in the sewers!"',
        },
      },
    ],
  },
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
            'Confidencia detalhes sobre as obras do Engenheiro Marcos, as pesquisas do Dr. Zenon Arquimedes na Clínica e os rumores das galerias sob a Praça.',
          en: 'Confides observations connecting Engineer Marcos’s projects, Dr. Zenon Arquimedes’s Clinic research, and rumors beneath the Square.',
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
