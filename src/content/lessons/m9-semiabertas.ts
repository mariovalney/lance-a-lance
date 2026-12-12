import type { LessonDef } from "@/content/types";
import { boardFor } from "@/content/lib/positions";
import { boardAfter, demo, fenAfter, ideaMove, lineScreen, nextMove, quiz, tapIdea } from "@/content/lib/openings";
import type { Square } from "@/lib/chess/squares";

/* The defences against 1.e4 that do not answer 1...e5, all played with Black. */

const BLACK = { orientation: "black" } as const;
const C_FILE: Square[] = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"];

/* ---------- Siciliana ---------- */

const OPEN = "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3";

export const lessonSiciliana: LessonDef = {
  id: "m9-l10",
  title: "Siciliana",
  summary: "1...`c5`: brigar por `d4` pelo lado e desequilibrar o jogo.",
  minutes: 6,
  build: () => [
    {
      kind: "explain",
      title: "Por que jogar a Siciliana",
      text: "É a resposta mais jogada contra 1.`e4` entre os mestres. O peão de `c5` briga pelo centro sem copiar as brancas, e o jogo fica desequilibrado. Quem quer jogar para ganhar com as pretas costuma escolhê-la.",
      steps: [
        "1.`e4` `c5`: o peão controla `d4`, mas pelo lado.",
        "2.`Nf3` `d6`: o cavalo prepara `d4`. O peão de `d6` vigia `e5` e abre o bispo de `c8`.",
        "3.`d4`: as brancas abrem o centro e oferecem uma troca de peões.",
      ],
      board: boardAfter("", BLACK),
      demo: demo("", [
        { san: "e4 c5", arrows: [{ from: "c5", to: "d4" }] },
        { san: "Nf3 d6", arrows: [{ from: "f3", to: "d4" }, { from: "d6", to: "e5" }] },
        { san: "d4", arrows: [{ from: "c5", to: "d4" }] },
      ]),
    },
    nextMove(
      "siciliana-cxd4",
      "e4 c5 Nf3 d6 d4",
      "Qual lance troca o seu peão de lado por um peão do centro?",
      ["cxd4", "Nf6", "e5", "Nc6"],
      "cxd4",
      "Depois de `cxd4` e `Nxd4`, as pretas ficam com dois peões centrais, em `d6` e `e7`, contra um só das brancas, em `e4`.",
      "Trocar o peão de lado",
    ),
    {
      kind: "explain",
      title: "A Siciliana Aberta",
      text: "Depois da troca, cada lado tem o seu trunfo.",
      steps: [
        "3...`cxd4` 4.`Nxd4`: troca feita. Conte os peões das colunas `d` e `e` de cada lado.",
        "A coluna `c` ficou sem peão preto. Ela é **semiaberta**: a torre preta vai usá-la contra `c2` e o cavalo de `c3`.",
        "4...`Nf6` 5.`Nc3`: o cavalo ataca `e4`, e as brancas defendem. As brancas têm mais espaço e peças mais rápidas; as pretas, o contra-ataque.",
        "Agora as pretas escolhem a variante: `a6` (Najdorf), `g6` (Dragão), `Nc6` (Clássica) ou `e6` (Scheveningen).",
      ],
      board: boardAfter("e4 c5 Nf3 d6 d4", BLACK),
      demo: demo("e4 c5 Nf3 d6 d4", [
        { san: "cxd4 Nxd4" },
        { area: C_FILE },
        { san: "Nf6 Nc3", arrows: [{ from: "f6", to: "e4" }, { from: "c3", to: "e4", tone: "good" }] },
        {
          arrows: [
            { from: "a7", to: "a6", tone: "hint" },
            { from: "g7", to: "g6", tone: "hint" },
            { from: "b8", to: "c6", tone: "hint" },
            { from: "e7", to: "e6", tone: "hint" },
          ],
        },
      ]),
    },
    tapIdea(
      "siciliana-centrais",
      OPEN,
      "Toque nos peões centrais que as pretas ainda têm.",
      ["d6", "e7"],
      "Peões centrais ficam nas colunas `d` e `e`.",
      "Dois contra um: as brancas só têm `e4`. Essa vantagem aparece no final, se as pretas sobreviverem ao ataque.",
      "Peões centrais",
    ),
    lineScreen({
      key: "siciliana-linha",
      prompt: "Jogue a Siciliana Aberta com as pretas.",
      before: "e4",
      line: "c5 Nf3 d6 d4 cxd4 Nxd4 Nf6",
      comments: ["Briga por `d4` pelo lado.", "Vigia `e5` e abre o bispo de `c8`.", "Troca o peão de lado por um do centro.", "Ataca `e4`: as brancas precisam defender com `Nc3`."],
      success: "É a posição de partida das variantes mais famosas da Siciliana, que a próxima lição mostra.",
      note: "Linha da Siciliana",
    }),
    ideaMove(
      "siciliana-qxd4",
      "e4 c5 Nf3 d6 d4 cxd4 Qxd4",
      "As brancas recapturaram com a dama. Ataque a dama desenvolvendo uma peça.",
      "Nc6",
      "O cavalo de `b8` alcança uma casa que ataca `d4`.",
      "A dama precisa sair de novo, e você ganha um tempo para desenvolver.",
      "Dama cedo no centro",
    ),
    {
      kind: "explain",
      title: "Quando as brancas evitam a Aberta",
      text: "Muita gente não quer enfrentar a teoria da Siciliana Aberta e joga outra coisa no segundo lance.",
      steps: [
        "**Alapin**: 2.`c3`. As brancas preparam `d4` para retomar com peão e ficar com dois peões no centro. Contra ela, ataque `e4` já, com 2...`Nf6`.",
        "**Fechada**: 2.`Nc3` e depois `g3`. As brancas não abrem o centro e preparam um ataque lento no lado do rei.",
        "**Gambito Smith-Morra**: 2.`d4` `cxd4` 3.`c3`. As brancas dão um peão por desenvolvimento rápido e colunas abertas.",
      ],
      board: boardAfter("e4 c5", BLACK),
      demo: demo("e4 c5", [
        { san: "c3 Nf6", arrows: [{ from: "c3", to: "d4", tone: "hint" }, { from: "f6", to: "e4" }] },
        { from: "e4 c5", san: "Nc3 Nc6 g3 g6 Bg2 Bg7 d3" },
        { from: "e4 c5", san: "d4 cxd4 c3 dxc3 Nxc3", arrows: [{ from: "f1", to: "c4", tone: "hint" }, { from: "d1", to: "d6", tone: "hint" }] },
      ]),
    },
    ideaMove(
      "siciliana-alapin",
      "e4 c5 c3 Nf6 e5",
      "Alapin: o peão de `e5` atacou o seu cavalo. Leve-o para o centro.",
      "Nd5",
      "Em `d5` o cavalo fica no centro e ainda não pode ser expulso por um peão.",
      "Depois de 4.`d4` `cxd4`, as pretas trocam o peão de `c`, e o cavalo de `d5` segue firme no centro.",
      "Contra a Alapin",
    ),
    tapIdea(
      "siciliana-coluna",
      OPEN,
      "Toque em qualquer casa da coluna semiaberta das pretas.",
      C_FILE,
      "É a coluna onde não sobrou nenhum peão preto.",
      "A coluna `c`. Com a torre nela, as pretas pressionam `c2` e o cavalo de `c3`.",
      "Coluna semiaberta",
    ),
    quiz(
      "siciliana-quiz",
      "Por que a Siciliana deixa o jogo desequilibrado?",
      "Os lados ficam com peões e planos diferentes",
      ["As pretas ficam com um peão a mais", "As damas saem cedo do tabuleiro"],
      "Ideia da Siciliana",
      "As pretas trocam um peão de lado por um do centro. As brancas costumam atacar no lado do rei, e as pretas usam a coluna `c` e o lado da dama.",
    ),
  ],
};

/* ---------- Najdorf e Dragão ---------- */

const NAJDORF = `${OPEN} a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O`;
const DRAGON = `${OPEN} g6 Be3 Bg7 f3 O-O Qd2 Nc6`;

export const lessonNajdorfDragao: LessonDef = {
  id: "m9-l11",
  title: "Najdorf e Dragão",
  summary: "Duas formas famosas de jogar a Siciliana Aberta: `a6` e `g6`.",
  minutes: 6,
  build: () => [
    {
      kind: "explain",
      title: "A Najdorf: 5...a6",
      text: "Tem o nome de Miguel Najdorf, mestre polonês que viveu na Argentina, e foi a arma de Fischer e de Kasparov. O lance de peão parece lento, mas prepara muita coisa.",
      steps: [
        "5...`a6`: o peão tira a casa `b5` dos cavalos e do bispo branco.",
        "Mais tarde, `b5` avança e ganha espaço no lado da dama.",
        "E `e5` pode vir para expulsar o cavalo de `d4` do centro.",
      ],
      board: boardAfter(OPEN, BLACK),
      demo: demo(OPEN, [
        { san: "a6", marks: { b5: "focus" }, arrows: [{ from: "a6", to: "b5" }] },
        { arrows: [{ from: "b7", to: "b5", tone: "hint" }] },
        { arrows: [{ from: "e7", to: "e5", tone: "hint" }, { from: "e5", to: "d4", tone: "hint" }] },
      ]),
    },
    lineScreen({
      key: "najdorf-linha",
      prompt: "Jogue a Najdorf contra o Ataque Inglês, com as pretas.",
      before: OPEN,
      line: "a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O",
      comments: [
        "Tira `b5` das peças brancas.",
        "Expulsa o cavalo de `d4` e ganha espaço.",
        "Vigia `d5`, a casa que o `e5` deixou sem peão para defendê-la.",
        "Prepara o roque.",
        "Rei seguro. As brancas vão fazer o roque grande e avançar `g4`.",
      ],
      success: "É o **Ataque Inglês**. A partida vira uma corrida: as brancas atacam o rei preto com peões, e as pretas atacam o rei branco com `b5` e `b4`.",
      note: "Linha da Najdorf",
    }),
    tapIdea(
      "najdorf-d5",
      `${OPEN} a6 Be3 e5 Nb3`,
      "Toque na casa que o lance `e5` enfraqueceu: nenhum peão preto pode mais vigiá-la.",
      ["d5"],
      "Procure a casa central, na frente do peão de `d6`, que só as peças pretas podem defender.",
      "`d5`. Se um cavalo branco chegar lá e ficar, ele domina o tabuleiro. Por isso o bispo vai para `e6`.",
      "A casa d5",
    ),
    {
      kind: "explain",
      title: "Roques em lados opostos",
      text: "No Ataque Inglês, cada rei fica de um lado, e os peões viram armas.",
      steps: [
        "10.`O-O-O` `Nbd7` 11.`g4` `b5`: os dois lados empurram os peões na direção do rei adversário.",
        "As brancas querem `g5`, para expulsar o cavalo que defende o roque preto. As pretas querem `b4`, para expulsar o cavalo de `c3`.",
      ],
      board: boardAfter(NAJDORF, BLACK),
      demo: demo(NAJDORF, [
        { san: "O-O-O Nbd7 g4 b5" },
        { arrows: [{ from: "g4", to: "g5", tone: "hint" }, { from: "b5", to: "b4", tone: "hint" }], marks: { f6: "focus", c3: "focus" } },
      ]),
    },
    quiz(
      "najdorf-quiz",
      "Com os reis em lados opostos, o que costuma decidir a partida?",
      "Quem abrir primeiro o rei do adversário",
      ["Quem tiver mais peças desenvolvidas no começo", "Quem trocar as damas primeiro"],
      "Roques opostos",
      "Os peões que avançam não protegem mais o próprio rei, que está do outro lado. Cada lance de defesa é um lance a menos de ataque.",
    ),
    {
      kind: "explain",
      title: "O Dragão: 5...g6",
      text: "No Dragão, o bispo vai para `g7`, na diagonal mais longa do tabuleiro. Conta-se que o nome veio dos peões pretos, cujo desenho lembraria a constelação do Dragão.",
      steps: [
        "5...`g6`: abre a casa `g7` para o bispo.",
        "6.`Be3` `Bg7` 7.`f3` `O-O`: o rei preto fica atrás do bispo, protegido.",
        "8.`Qd2` `Nc6`: as brancas preparam `Bh6`, para trocar o bispo do Dragão, e o avanço `h4`-`h5`, para abrir a coluna `h`. É o **Ataque Iugoslavo**.",
      ],
      board: boardAfter(OPEN, BLACK),
      demo: demo(OPEN, [
        { san: "g6", marks: { g7: "focus" } },
        { san: "Be3 Bg7 f3 O-O" },
        { san: "Qd2 Nc6", arrows: [{ from: "e3", to: "h6", tone: "hint" }, { from: "h2", to: "h5", tone: "hint" }] },
      ]),
    },
    lineScreen({
      key: "dragao-linha",
      prompt: "Jogue o Dragão com as pretas.",
      before: OPEN,
      line: "g6 Be3 Bg7 f3 O-O Qd2 Nc6",
      comments: ["Abre `g7` para o bispo.", "O bispo vai para a diagonal longa.", "Rei seguro atrás do bispo.", "Desenvolve e pressiona `d4`."],
      success: "As pretas estão prontas para contra-atacar no centro e no lado da dama.",
      note: "Linha do Dragão",
    }),
    tapIdea(
      "dragao-tapa",
      DRAGON,
      "Toque na peça preta que tapa a diagonal do bispo de `g7`.",
      ["f6"],
      "Siga a diagonal de `g7` em direção ao centro.",
      "O cavalo de `f6`. Quando ele sair, o bispo enxerga até `b2`, e o lado da dama das brancas sente.",
      "A diagonal do Dragão",
      "black",
    ),
    ideaMove(
      "dragao-d5",
      `${DRAGON} O-O-O`,
      "As brancas fizeram o roque grande. Abra o centro contra o rei delas com um peão.",
      "d5",
      "O peão de `d6` avança e oferece a troca no centro.",
      "Com o centro aberto, as peças pretas chegam ao rei branco mais rápido do que os peões brancos chegam ao seu.",
      "Contra-ataque no Dragão",
    ),
    quiz(
      "dragao-quiz",
      "Qual é o plano típico das brancas contra o Dragão?",
      "Trocar o bispo de g7 com Bh6 e abrir a coluna h",
      ["Trocar as damas cedo", "Atacar no lado da dama com a4 e b4"],
      "Plano contra o Dragão",
      "Sem o bispo de `g7`, as casas escuras em volta do rei preto ficam fracas, e a coluna `h` aberta leva a dama e a torre até lá.",
    ),
  ],
};

/* ---------- Francesa ---------- */

const ADVANCE = "e4 e6 d4 d5 e5";

export const lessonFrancesa: LessonDef = {
  id: "m9-l12",
  title: "Francesa",
  summary: "1...`e6` e 2...`d5`: uma corrente de peões firme, com contra-ataque.",
  minutes: 6,
  build: () => [
    {
      kind: "explain",
      title: "Por que jogar a Francesa",
      text: "Na Francesa, `e6` prepara `d5`. Quando as brancas trocarem ou avançarem, o peão de `d5` está sempre apoiado. A posição fica fechada e firme, e as pretas atacam a base da corrente de peões branca.",
      tip: "Em Partidas famosas, a partida das moedas de ouro, de Marshall, começa com uma Francesa.",
      steps: ["1.`e4` `e6`: prepara `d5`.", "2.`d4`: as brancas ocupam o centro com dois peões."],
      board: boardAfter("", BLACK),
      demo: demo("", [{ san: "e4 e6", arrows: [{ from: "e6", to: "d5", tone: "hint" }] }, { san: "d4" }]),
    },
    nextMove(
      "francesa-d5",
      "e4 e6 d4",
      "Qual lance ataca `e4` com um peão?",
      ["d5", "Nf6", "c5", "b6"],
      "d5",
      "`d5` ataca `e4`, e o peão de `e6` o protege. Por isso a Francesa começa com `e6`.",
      "Atacar e4",
    ),
    lineScreen({
      key: "francesa-linha",
      prompt: "Jogue a Francesa Clássica com as pretas.",
      before: "e4",
      line: "e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5",
      comments: [
        "Prepara `d5`.",
        "Ataca `e4`, com `e6` de apoio.",
        "Ataca `e4` de novo.",
        "Desfaz a cravada do cavalo.",
        "O cavalo foge do peão de `e5`.",
        "Recaptura e deixa o roque pronto.",
        "Rei seguro.",
        "Ataca `d4`, a base da corrente de peões branca.",
      ],
      success: "Depois vêm `Nc6` e `Qb6`, sempre contra `d4`. As brancas atacam no lado do rei, com `f4`-`f5`.",
      note: "Linha da Francesa",
    }),
    tapIdea(
      "francesa-base",
      ADVANCE,
      "Variante do Avanço: as brancas jogaram `e5`. Toque no peão que é a base da corrente branca.",
      ["d4"],
      "A corrente é `d4`-`e5`. A base é o peão de trás, que segura o da frente.",
      "Se `d4` cair, `e5` fica sem apoio. Por isso as pretas atacam `d4`, e não `e5`.",
      "Base da corrente",
    ),
    ideaMove(
      "francesa-c5",
      ADVANCE,
      "Ataque a base da corrente com um peão.",
      "c5",
      "O peão de `c7` chega a `c5` e ataca `d4`.",
      "Depois vêm `Nc6` e `Qb6`, todos contra `d4`.",
      "Atacar a base",
    ),
    ideaMove(
      "francesa-qb6",
      `${ADVANCE} c5 c3 Nc6 Nf3`,
      "Junte a dama ao ataque contra `d4`.",
      "Qb6",
      "Em `b6`, a dama ataca `d4` e ainda mira o peão de `b2`.",
      "Três peças contra `d4`: o peão de `c5`, o cavalo e a dama.",
      "Dama contra d4",
    ),
    lineScreen({
      key: "francesa-armadilha",
      prompt: "Com as brancas: as pretas tomaram `d4` com o cavalo, contando com a dama de `b6`. Puna o erro.",
      before: `${ADVANCE} c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4`,
      line: "Nxd4 Qxd4 Bb5+ Bd7 Qxd4",
      comments: ["Troca os cavalos.", "O bispo sai de `d3` com xeque, e a dama de `d1` passa a atacar a dama preta.", "A dama preta cai."],
      success: "O peão de `d4` parecia solto, mas o bispo de `d3` escondia um ataque descoberto da dama.",
      note: "Armadilha da Francesa",
    }),
    tapIdea(
      "francesa-bispo",
      ADVANCE,
      "Toque na peça preta que ficou presa atrás dos próprios peões.",
      ["c8"],
      "Procure o bispo que não tem nenhuma casa livre na frente.",
      "O bispo de `c8` esbarra em `e6`. É o preço da Francesa: os jogadores tentam trocá-lo ou tirá-lo pelo lado da dama, com `b6` e `Ba6`.",
      "O bispo ruim",
    ),
    {
      kind: "explain",
      title: "As variantes",
      text: "Além do Avanço, as brancas têm três caminhos principais.",
      steps: [
        "**Winawer**: 3.`Nc3` `Bb4`. O bispo crava o cavalo que defende `e4`. Depois de 4.`e5` `c5` 5.`a3` `Bxc3+` 6.`bxc3`, as brancas ficam com peões dobrados e os dois bispos.",
        "**Troca**: 3.`exd5` `exd5`. A posição fica simétrica, e o bispo de `c8` sai livre. É a variante mais calma.",
        "**Tarrasch**: 3.`Nd2`. O cavalo defende `e4` sem ficar na mira de `Bb4`.",
      ],
      board: boardAfter("e4 e6 d4 d5", BLACK),
      demo: demo("e4 e6 d4 d5", [
        { san: "Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3", marks: { c2: "focus", c3: "focus" } },
        { from: "e4 e6 d4 d5", san: "exd5 exd5", arrows: [{ from: "c8", to: "g4", tone: "good" }] },
        { from: "e4 e6 d4 d5", san: "Nd2", arrows: [{ from: "d2", to: "e4", tone: "good" }] },
      ]),
    },
  ],
};

/* ---------- Caro-Kann ---------- */

const CARO = "e4 c6 d4 d5 Nc3 dxe4 Nxe4";

export const lessonCaroKann: LessonDef = {
  id: "m9-l13",
  title: "Caro-Kann",
  summary: "1...`c6` e 2...`d5`: a firmeza da Francesa com o bispo livre.",
  minutes: 6,
  build: () => [
    {
      kind: "explain",
      title: "Por que jogar a Caro-Kann",
      text: "A Caro-Kann também apoia `d5` com um peão, como a Francesa, mas com `c6`. Assim o bispo de `c8` não fica preso: ele sai antes de `e6`. A estrutura é firme e chega bem ao final. O nome vem de Horatio Caro e Marcus Kann, que a analisaram em 1886.",
      tip: "Em Partidas famosas, Réti x Tartakower e Deep Blue x Kasparov começam com uma Caro-Kann.",
      steps: [
        "1.`e4` `c6`: prepara `d5`.",
        "2.`d4` `d5`: o peão ataca `e4`, com `c6` de apoio. A diagonal do bispo de `c8` continua aberta.",
        "3.`Nc3`: as brancas defendem `e4`. Agora as pretas decidem como continuar.",
      ],
      board: boardAfter("", BLACK),
      demo: demo("", [
        { san: "e4 c6", arrows: [{ from: "c6", to: "d5", tone: "hint" }] },
        { san: "d4 d5", arrows: [{ from: "d5", to: "e4" }, { from: "c8", to: "f5", tone: "good" }] },
        { san: "Nc3", arrows: [{ from: "c3", to: "e4", tone: "good" }] },
      ]),
    },
    ideaMove(
      "caro-dxe4",
      "e4 c6 d4 d5 Nc3",
      "As brancas defenderam `e4`. Troque o peão do centro.",
      "dxe4",
      "Capture em `e4` com o peão de `d5`.",
      "Depois de `Nxe4`, o cavalo branco fica no centro, e você vai atacá-lo desenvolvendo.",
      "Trocar no centro",
    ),
    ideaMove(
      "caro-bf5",
      CARO,
      "Desenvolva o bispo atacando o cavalo.",
      "Bf5",
      "O bispo de `c8` tem uma casa que ataca `e4`.",
      "O bispo saiu antes que `e6` fechasse a diagonal dele.",
      "O bispo sai",
    ),
    lineScreen({
      key: "caro-linha",
      prompt: "Jogue a Caro-Kann Clássica com as pretas.",
      before: "e4",
      line: "c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7",
      comments: [
        "Prepara `d5`.",
        "Ataca `e4`, com `c6` de apoio.",
        "Troca no centro.",
        "Desenvolve atacando o cavalo, antes de `e6`.",
        "O cavalo de `g3` atacou o bispo. Ele recua e continua na diagonal.",
        "Abre a casa `h7` para o bispo, que vai precisar dela quando `h5` vier.",
        "Desenvolve e vigia `e5`.",
        "O bispo foge do peão de `h5` e continua vivo.",
      ],
      success: "Depois, `Bd3` troca os bispos, e as pretas jogam `e6` e `Ngf6`. Estrutura firme e sem peça ruim.",
      note: "Linha da Caro-Kann",
    }),
    lineScreen({
      key: "caro-mate",
      prompt: "Com as brancas: as pretas jogaram `Ngf6` sem ver o que a dama em `e2` faz. Dê mate em um lance.",
      before: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6",
      line: "Nd6#",
      comments: ["Mate abafado: o rei está cercado pelas próprias peças."],
      mate: true,
      success: "O peão de `e7` não pode capturar o cavalo: ele está cravado pela dama em `e2`.",
      note: "Mate abafado na Caro-Kann",
    }),
    nextMove(
      "caro-avanco",
      "e4 c6 d4 d5 e5",
      "Variante do Avanço: as brancas fecharam o centro. Qual lance tira o bispo de `c8` antes de `e6`?",
      ["Bf5", "e6", "Nd7", "h6"],
      "Bf5",
      "`Bf5` tira o bispo antes que `e6` o prenda. Depois vêm `e6` e `c5`, contra a base `d4`.",
      "Contra o Avanço",
    ),
    ideaMove(
      "caro-troca",
      "e4 c6 d4 d5 exd5",
      "Variante da Troca: as brancas capturaram em `d5`. Retome do jeito certo.",
      "cxd5",
      "Retome com o peão de `c6`. Com a dama em `d5`, `Nc3` a expulsa com ganho de tempo.",
      "Com o peão em `d5`, o centro está seguro e a dama fica em casa.",
      "Variante da Troca",
    ),
    {
      kind: "explain",
      title: "As variantes",
      text: "Depois de 3.`Nc3` `dxe4` 4.`Nxe4`, o bispo não é a única opção.",
      steps: [
        "**4...`Nd7`**: o cavalo prepara `Ngf6` sem deixar as brancas dobrarem seus peões com `Nxf6`. É a linha de Karpov, a mesma de Deep Blue x Kasparov.",
        "**4...`Nf6`**: o cavalo ataca o de `e4` na hora. Se as brancas trocarem em `f6`, as pretas ficam com peões dobrados e jogo ativo.",
        "**Panov**: 3.`exd5` `cxd5` 4.`c4`. As brancas aceitam um peão isolado em `d4` em troca de peças ativas.",
      ],
      board: boardAfter(CARO, BLACK),
      demo: demo(CARO, [
        { san: "Nd7", arrows: [{ from: "g8", to: "f6", tone: "hint" }] },
        { from: CARO, san: "Nf6", arrows: [{ from: "f6", to: "e4" }] },
        { from: "e4 c6 d4 d5", san: "exd5 cxd5 c4 Nf6 Nc3", arrows: [{ from: "c4", to: "d5" }] },
      ]),
    },
    quiz(
      "caro-quiz",
      "Qual é a diferença da Caro-Kann para a Francesa?",
      "O bispo de c8 sai antes de o peão ir para e6",
      ["As pretas não jogam d5", "As pretas sempre fazem o roque grande"],
      "Caro-Kann e Francesa",
      "Nas duas, `d5` tem apoio de peão. Na Caro-Kann, o apoio vem de `c6`, e a diagonal do bispo de `c8` fica aberta.",
    ),
  ],
};

/* ---------- Escandinava ---------- */

const SCANDI = "e4 d5 exd5 Qxd5 Nc3";

export const lessonEscandinava: LessonDef = {
  id: "m9-l14",
  title: "Escandinava",
  summary: "1...`d5`: atacar `e4` no primeiro lance.",
  minutes: 5,
  build: () => [
    {
      kind: "explain",
      title: "Por que jogar a Escandinava",
      text: "A Escandinava ataca `e4` no primeiro lance. O plano é curto e fácil de lembrar: dama em `a5`, bispo em `f5`, peões em `c6` e `e6`. O preço é a dama sair cedo e as brancas ganharem um tempo atacando-a.",
      steps: [
        "1.`e4` `d5`: o peão ataca `e4` na hora.",
        "2.`exd5` `Qxd5`: as pretas recuperam o peão com a dama.",
        "3.`Nc3`: o cavalo sai atacando a dama, e as brancas ganham um tempo.",
      ],
      board: boardAfter("", BLACK),
      demo: demo("", [
        { san: "e4 d5", arrows: [{ from: "d5", to: "e4" }] },
        { san: "exd5 Qxd5" },
        { san: "Nc3", arrows: [{ from: "c3", to: "d5" }] },
      ]),
    },
    {
      kind: "move",
      key: "escandinava-dama",
      prompt: "A dama foi atacada. Leve-a para uma casa onde ela fique segura por um bom tempo.",
      board: boardFor(fenAfter(SCANDI), { lastMove: ["b1", "c3"] }),
      accept: (m) => ["Qa5", "Qd6", "Qd8"].includes(m.san),
      solution: "d5a5",
      wrong: (m) => `\`${m.san}\` deixa a dama exposta a novos ataques. Os mestres usam \`a5\`, \`d6\` ou \`d8\`.`,
      success: (m) =>
        m.san === "Qa5"
          ? "A linha principal: de `a5`, a dama olha para o rei branco pela diagonal."
          : m.san === "Qd6"
            ? "A linha moderna: a dama fica perto do centro e apoia `e5`."
            : "A mais modesta: a dama volta para casa e não sofre mais ataques.",
      mistakeNote: "Para onde vai a dama",
    },
    lineScreen({
      key: "escandinava-linha",
      prompt: "Jogue a Escandinava com as pretas.",
      before: "e4",
      line: "d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6",
      comments: [
        "Ataca `e4` já.",
        "Recupera o peão.",
        "Foge do cavalo e mira o rei branco pela diagonal.",
        "Desenvolve e vigia `d5` e `e4`.",
        "Abre a casa `c7` para a dama recuar e controla `d5` e `b5`.",
        "O bispo sai antes de `e6`.",
        "Abre o bispo de `f8`. A estrutura está pronta.",
      ],
      success: "É a estrutura da Caro-Kann, com a dama já fora de casa. Depois vêm `Nbd7`, `Bb4` ou `Be7`, e o roque.",
      note: "Linha da Escandinava",
    }),
    tapIdea(
      "escandinava-cravada",
      `${SCANDI} Qa5 d4`,
      "Depois de `d4`, uma peça branca ficou cravada pela sua dama. Toque nela.",
      ["c3"],
      "Siga a diagonal da dama de `a5` até o rei branco.",
      "O cavalo de `c3` não pode sair sem deixar o rei em xeque. Por isso as brancas logo jogam `Bd2`.",
      "Cravada na Escandinava",
    ),
    nextMove(
      "escandinava-nc3",
      "e4 d5 exd5 Qxd5",
      "Com as brancas: qual lance desenvolve atacando a dama?",
      ["Nc3", "Nf3", "d4", "Bc4"],
      "Nc3",
      "`Nc3` desenvolve com ganho de tempo. `Nf3` e `d4` não atacam nada, e `Bc4` entrega o bispo: a dama captura em `c4`.",
      "Atacar a dama",
    ),
    ideaMove(
      "escandinava-bd2",
      `${SCANDI} Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5`,
      "Com as brancas: desfaça a cravada do cavalo de `c3` desenvolvendo o bispo de `c1`.",
      "Bd2",
      "Coloque o bispo entre o cavalo e o rei, na diagonal `a5`-`e1`.",
      "O cavalo está livre. E, se ele sair de `c3`, o bispo de `d2` ataca a dama de `a5`.",
      "Desfazer a cravada",
    ),
    {
      kind: "explain",
      title: "As variantes",
      text: "A dama não precisa ir sempre para `a5`, e nem precisa capturar em `d5`.",
      steps: [
        "**3...`Qd6`**: a dama fica no centro e apoia `e5`. Muitos mestres a jogam hoje.",
        "**3...`Qd8`**: a dama volta para casa. É lenta, mas ninguém mais a incomoda.",
        "**2...`Nf6`**: as pretas não capturam com a dama. O cavalo recupera o peão em `d5` depois, e a dama fica em casa.",
      ],
      board: boardAfter(SCANDI, BLACK),
      demo: demo(SCANDI, [
        { san: "Qd6", arrows: [{ from: "d6", to: "e5", tone: "hint" }] },
        { from: SCANDI, san: "Qd8" },
        { from: "e4 d5 exd5", san: "Nf6 d4", arrows: [{ from: "f6", to: "d5" }] },
      ]),
    },
    ideaMove(
      "escandinava-nxd5",
      "e4 d5 exd5 Nf6 d4",
      "Recupere o peão com o cavalo.",
      "Nxd5",
      "O peão de `d5` está sem defesa, e o cavalo de `f6` o alcança.",
      "Peão recuperado, e a dama continua em casa, longe dos ataques.",
      "Escandinava com Nf6",
    ),
    quiz(
      "escandinava-quiz",
      "Qual é o preço da Escandinava?",
      "A dama sai cedo e as brancas ganham tempo atacando-a",
      ["As pretas ficam sem o roque", "O bispo de c8 fica preso"],
      "Ideia da Escandinava",
      "Por isso a dama vai para uma casa onde não será incomodada de novo tão cedo, como `a5`.",
    ),
  ],
};
