# Assets — Aventura Mágica na Fazenda / Magical Farm Adventure

Esta pasta contém os recursos externos (pixel art e áudio) carregados automaticamente pelo `src/assetManager.ts`.
Enquanto um arquivo ainda não existir aqui, o jogo usa automaticamente o **placeholder procedural em pixel art** como fallback silencioso (sem erros ou travamentos). Assim que você adicionar o `.png` correspondente com o nome abaixo, o jogo passa a renderizá-lo automaticamente em escala pixel-perfect (`imageSmoothingEnabled = false`).

---

## Estrutura de Pastas e Nomes Esperados

### `public/assets/sprites/`
Sprites de personagens e NPCs (escala padrão **32×48 px** por quadro):
- `player.png` — Protagonista. Aceita:
  - **1 quadro estático** (`32×48 px`), **ou**
  - **Spritesheet 4×4** (`128×192 px`): 4 colunas de animação de passo × 4 linhas de direção (`Linha 0: Sul`, `Linha 1: Norte`, `Linha 2: Oeste`, `Linha 3: Leste`).
- `gideon.png` — NPC Gideão / Gideon (`32×48 px` ou `36×52 px`, ancorado na base).
- `clara.png` — NPC Dona Clara Moinho (`32×48 px`, ancorado na base).
- `bartolomeu.png` — NPC Prefeito Bartolomeu Vesper (`32×48 px`, ancorado na base).
- `helena.png` — NPC Helena Ferro-Frio (`32×48 px`, ancorado na base).
- `silas.png` — NPC Dr. Silas Orvalho (`32×48 px`, ancorado na base).
- `livia.png` — NPC Irmã Lívia (`32×48 px`, ancorado na base).
- `camila.png` — NPC Camila Ritmo (`32×48 px`, ancorado na base).
- `mateus.png` — NPC Mateus das Docas (`32×48 px`, ancorado na base).
- `tenorio.png` — NPC Padre Tenório (`32×48 px`, Praça da Igreja).
- `maria_helena.png` — NPC Beata Maria Helena (`32×48 px`, Praça da Igreja).
- `bruto.png` — NPC Mestre Bruto Valente (`32×48 px`, Academia Ferro & Vigor).
- `lucas.png` — NPC Lucas Vento-Sul (`32×48 px`, Loja Geral).
- `rafael.png` — NPC Rafael Lenha-Forte (`32×48 px`, Loja de Decoração).
- `beatriz.png` — NPC Beatriz Agulha-Dourada (`32×48 px`, Alfaiataria).
- `sofia.png` — NPC Sofia Maré-Alta (`32×48 px`, Loja da Praia).
- `arthur.png` — NPC Arthur Sombrio (`32×48 px`, Praça da Igreja).

### `public/assets/portraits/`
Retratos para diálogos (escala recomendada **128×128 px**):
- `gideon_neutral.png` — Retrato neutro de Gideão.
- `gideon_sarcastic.png` — Retrato sarcástico de Gideão.
- `gideon_happy.png` — Retrato feliz/aprovador de Gideão.
- `gideon_worried.png` — Retrato surpreso/preocupado de Gideão.
- `gideon_dark.png` — Retrato sombrio/enigmático de Gideão.
- `bartolomeu_neutral.png` — Retrato neutro do Prefeito Bartolomeu.
- `bartolomeu_angry.png` — Retrato irritado do Prefeito Bartolomeu.
- `bartolomeu_happy.png` — Retrato satisfeito do Prefeito Bartolomeu.
- `clara_happy.png` — Retrato feliz de Dona Clara.
- `clara_neutral.png` — Retrato neutro de Dona Clara.
- `helena_neutral.png` / `helena_happy.png` — Retratos de Helena Ferro-Frio.
- `silas_neutral.png` / `silas_happy.png` — Retratos do Dr. Silas Orvalho.
- `livia_neutral.png` / `livia_happy.png` — Retratos de Irmã Lívia.
- `camila_neutral.png` / `camila_happy.png` — Retratos de Camila Ritmo.
- `mateus_neutral.png` / `mateus_happy.png` — Retratos de Mateus das Docas.
- `tenorio_neutral.png` / `tenorio_happy.png` — Retratos de Padre Tenório.
- `maria_helena_neutral.png` / `maria_helena_happy.png` — Retratos de Beata Maria Helena.
- `bruto_neutral.png` / `bruto_happy.png` — Retratos de Mestre Bruto Valente.
- `lucas_neutral.png` / `lucas_happy.png` — Retratos de Lucas Vento-Sul.
- `rafael_neutral.png` / `rafael_happy.png` — Retratos de Rafael Lenha-Forte.
- `beatriz_neutral.png` / `beatriz_happy.png` — Retratos de Beatriz Agulha-Dourada.
- `sofia_neutral.png` / `sofia_happy.png` — Retratos de Sofia Maré-Alta.
- `arthur_neutral.png` / `arthur_happy.png` — Retratos de Arthur Sombrio.

### `public/assets/tiles/`
Tilesets de terreno (**32×32 px** por tile) e edificações:
- `farm_tileset.png` — Faixa horizontal com 5 tiles de `32×32 px` (`160×32 px`):
  1. `0`: Grama base (`#3E6B48`)
  2. `1`: Grama com flores/trevos
  3. `2`: Paralelepípedos (`#363D4A`)
  4. `3`: Solo fértil preparado (`#4A3528`)
  5. `4`: Chão de floresta escura (`#1B2A38`)
- `town_tileset.png` — Tileset da Praça Central de Cinzaverde (`32×32 px` por tile).
- `house.png` — Casa do protagonista (escala sugerida **192×150 px**, ancorada na base da varanda).
- `barn.png` — Celeiro antigo com fresta rúnica (escala sugerida **160×128 px**, ancorada na base).

### `public/assets/crops/`
Spritesheets horizontais de 5 estágios de crescimento (**160×32 px** = 5 quadros de `32×32 px`: `0: semente`, `1: broto`, `2: médio`, `3: florindo`, `4: maduro`):
- `nabo_da_bruma.png` — Nabo da Bruma / Mist-Turnip (4 dias).
- `trigo_dourado.png` — Trigo Dourado / Golden Wheat (5 dias).
- `erva_doce.png` — Erva-Doce de Cinza / Ash-Fennel (6 dias, rebrota em 3 dias).
- `morango.png` — Morango de Muro / Wall-Strawberry (8 dias, rebrota em 4 dias).
- `flor_pacto_eterno.png` — Flor do Pacto Eterno / Eternal Pact Flower (5 dias, recompensa lendária 12/12 Cartas).

### `public/assets/ui/`
Logotipos bilíngues, ilustrações de cartas e ícones de interface:
- `logo_pt.png` — Logotipo da tela inicial em Português (BR) (substitui o título tipográfico automaticamente).
- `logo_en.png` — Logotipo da tela inicial em English (substitui o título tipográfico automaticamente).
- `card_02.png` — Ilustração da Carta #02 ("A Carta do Espantalho Vivo" / "The Living Scarecrow").
- `card_03.png` — Ilustração da Carta #03 ("A Carta do Carimbo Perdido" / "The Lost Stamp").
- `card_04.png` — Ilustração da Carta #04 ("A Carta do Fermento de Ouro" / "The Golden Yeast").
- `card_05.png` — Ilustração da Carta #05 ("A Carta da Engrenagem Silenciosa" / "The Silent Gear").
- `card_06.png` — Ilustração da Carta #06 ("A Carta do Frasco Proibido" / "The Forbidden Vial Card").
- `card_07.png` — Ilustração da Carta #07 ("A Carta dos Menires" / "The Menhir Card").
- `card_08.png` — Ilustração da Carta #08 ("A Carta da Página Arrancada" / "The Torn Page").
- `card_09.png` — Ilustração da Carta #09 ("A Carta da Maré Baixa" / "The Low-Tide Card").
- `card_10.png` — Ilustração da Carta #10 ("A Carta do Navio Fantasma" / "The Ghost Ship Card").
- `card_11.png` — Ilustração da Carta #11 ("A Carta do Sinete de Ferro" / "The Iron Signet Card").
- `card_12.png` — Ilustração da Carta #12 ("A Carta do Pacto da Terra" / "The Earth Pact Card").
- `icons.png` — *(Etapas futuras)* Folha de ícones de HUD/inventário (`16×16 px` ou `32×32 px`).

### `public/assets/audio/`
Músicas e efeitos sonoros (`.ogg` / `.wav`):
- `mus_menu.ogg` — *(Etapas futuras)* Tema musical da tela inicial.
- `sfx_hoe.wav` — *(Etapa 02)* Efeito sonoro de enxada no solo.

---

## Verificação no Jogo
Pressione **[F1]** durante o jogo ou na tela inicial para abrir o modo debug (Title-Safe Area 90%) e conferir o contador discreto de assets externos carregados (`Assets: X/Y carregados`).
