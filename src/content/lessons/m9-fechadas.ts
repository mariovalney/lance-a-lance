import type { LessonDef } from "@/content/types";
import { boardFor } from "@/content/lib/positions";
import { boardAfter, demo, fenAfter, ideaMove, lastOf, lineScreen, nextMove, quiz, tapIdea } from "@/content/lib/openings";

/* The defences against 1.d4 after the Queen's Gambit, and 1.c4 for White. */

const BLACK = { orientation: "black" } as const;
const WHITE = { orientation: "white" } as const;

/* ---------- Eslava ---------- */

const SLOW_SLAV = "d4 d5 c4 c6 Nf3 Nf6 e3 Bf5 cxd5 cxd5 Qb3";
const B7_DEFENCES = ["Qc7", "Qc8", "Qb6", "Qd7", "b6"];

export const lessonEslava: LessonDef = {
  id: "m9-l15",
  title: "Eslava",
  summary: "2...`c6`: segurar `d5` sem prender o bispo de `c8`.",
  minutes: 6,
  build: () => [
    {
      kind: "explain",
      title: "Por que jogar a Eslava",
      text: "Contra o Gambito da Dama, o lance `e6` segura `d5`, mas prende o bispo de `c8`. A Eslava segura `d5` com outro peão e deixa esse bispo livre. É a ideia da Caro-Kann, agora contra 1.`d4`.",
      steps: [
        "1.`d4` `d5` 2.`c4`: as brancas atacam `d5`.",
        "Com 2...`e6`, o peão segura `d5`, mas o bispo de `c8` fica atrás dele, sem caminho.",
        "A Eslava escolhe outro peão para segurar `d5`, um que não fica na frente do bispo.",
      ],
      board: boardAfter("", BLACK),
      demo: demo("", [
        { san: "d4 d5 c4", arrows: [{ from: "c4", to: "d5" }] },
        { san: "e6", marks: { c8: "focus" } },
        { from: "d4 d5 c4", arrows: [{ from: "c8", to: "h3", tone: "good" }] },
      ]),
    },
    nextMove(
      "eslava-c6",
      "d4 d5 c4",
      "Qual lance segura `d5` com um peão e deixa a diagonal do bispo de `c8` livre?",
      ["c6", "e6", "Nf6", "dxc4"],
      "c6",
      "`c6` apoia `d5`, e o caminho `c8`-`h3` continua aberto. `e6` também segura, mas prende o bispo.",
      "O lance da Eslava",
    ),
    ideaMove(
      "eslava-a4",
      "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4",
      "Com as brancas: as pretas tomaram o peão de `c4` e querem segurá-lo com `b5`. Impeça isso.",
      "a4",
      "O peão de `a2` alcança uma casa de onde vigia `b5`.",
      "Agora `b5` é respondido com `axb5`. O preço é a casa `b4`, que nenhum peão branco vigia mais.",
      "Impedir b5",
    ),
    tapIdea(
      "eslava-b4",
      "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4",
      "Toque na casa que o lance `a4` deixou sem nenhum peão branco para vigiá-la.",
      ["b4"],
      "Os peões de `a` e de `c` vigiavam essa casa. Agora nenhum dos dois alcança.",
      "`b4`. O bispo de `f8` vai para lá e crava o cavalo de `c3`.",
      "A casa b4",
    ),
    lineScreen({
      key: "eslava-linha",
      prompt: "Jogue a Eslava com as pretas.",
      before: "d4",
      line: "d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O",
      comments: [
        "Ocupa o centro.",
        "Segura `d5` e deixa o bispo de `c8` livre.",
        "Desenvolve e vigia `e4`.",
        "Toma o peão e ameaça segurá-lo com `b5`.",
        "O bispo sai antes que `e6` feche o caminho dele.",
        "Abre o bispo de `f8`.",
        "Usa a casa `b4` e crava o cavalo.",
        "Rei seguro.",
      ],
      success: "As brancas recuperaram o peão, mas o bispo de `c8` está fora da corrente de peões. Depois, o cavalo de `f6` costuma pular para `e4`.",
      note: "Linha da Eslava",
    }),
    {
      kind: "explain",
      title: "As variantes",
      text: "As pretas podem misturar a Eslava com o Gambito Recusado, e as brancas podem escolher caminhos mais calmos.",
      steps: [
        "**Semi-Eslava**: 4...`e6`. As pretas têm os dois peões, `c6` e `e6`, segurando `d5`. Na **Meran**, depois de 5.`e3` `Nbd7` 6.`Bd3` `dxc4` 7.`Bxc4` `b5`, o peão expulsa o bispo e ganha espaço no lado da dama.",
        "**Troca**: 3.`cxd5` `cxd5`. A posição fica simétrica e calma.",
        "**Eslava Lenta**: 4.`e3` `Bf5` 5.`cxd5` `cxd5` 6.`Qb3`. Com o bispo fora de casa, o peão de `b7` ficou sem defesa, e a dama branca o ataca.",
      ],
      board: boardAfter("d4 d5 c4 c6 Nf3 Nf6 Nc3", BLACK),
      demo: demo("d4 d5 c4 c6 Nf3 Nf6 Nc3", [
        { san: "e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5", arrows: [{ from: "b5", to: "c4" }] },
        { from: "d4 d5 c4", san: "c6 cxd5 cxd5" },
        { from: "d4 d5 c4 c6 Nf3 Nf6", san: "e3 Bf5 cxd5 cxd5 Qb3", arrows: [{ from: "b3", to: "b7" }], marks: { b7: "focus" } },
      ]),
    },
    {
      kind: "move",
      key: "eslava-b7",
      prompt: "Eslava Lenta: a dama de `b3` ataca `b7`. Defenda o peão.",
      board: boardFor(fenAfter(SLOW_SLAV), { lastMove: lastOf(SLOW_SLAV) }),
      accept: (m) => B7_DEFENCES.includes(m.san),
      solution: "d8c7",
      wrong: (m) =>
        m.san === "Bc8"
          ? "`Bc8` defende, mas leva o bispo de volta para casa. Defenda com a dama ou com um peão."
          : m.san.endsWith("+")
            ? `\`${m.san}\` dá xeque, mas, depois da defesa, o peão de \`b7\` continua solto.`
            : `Depois de \`${m.san}\`, a dama captura em \`b7\` e ataca a torre de \`a8\`.`,
      success: (m) =>
        m.san === "b6"
          ? "O peão saiu do ataque. Funciona, mas deixa a casa `c6` fraca."
          : m.san === "Qb6"
            ? "A dama se põe na frente do peão. Se as brancas trocarem, a coluna `a` abre para a sua torre."
            : m.san === "Qd7"
              ? "A dama defende `b7` pela sétima fileira."
              : "A dama defende `b7` e ainda olha a coluna `c`, que ficou aberta.",
      mistakeNote: "O peão de b7 na Eslava",
    },
    quiz(
      "eslava-quiz",
      "Qual é a vantagem da Eslava sobre o Gambito da Dama Recusado?",
      "O bispo de c8 sai antes de e6 fechar o caminho dele",
      ["As pretas ganham um peão", "O rei preto fica seguro sem fazer o roque"],
      "Ideia da Eslava",
      "O preço é o peão de `b7`: sem o bispo em casa, ele fica sem defensor, e as brancas o atacam com `Qb3`.",
    ),
  ],
};

/* ---------- Índia do Rei ---------- */

const KID = "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2";
const KID_CLOSED = `${KID} e5 O-O Nc6 d5 Ne7`;

export const lessonIndiaRei: LessonDef = {
  id: "m9-l16",
  title: "Índia do Rei",
  summary: "Deixar as brancas montarem o centro e atacá-lo depois, com o rei já seguro.",
  minutes: 7,
  build: () => [
    {
      kind: "explain",
      title: "Por que jogar a Índia do Rei",
      text: "Na Índia do Rei, as pretas deixam as brancas montarem um centro grande. Primeiro guardam o rei; depois atacam esse centro com um peão. É uma ideia dos **hipermodernos**, mestres dos anos 1920: o centro pode ser vigiado de longe e atacado mais tarde. Foi uma das armas de Fischer e de Kasparov.",
      steps: [
        "1.`d4` `Nf6` 2.`c4` `g6`: o bispo vai para `g7`, na diagonal mais longa do tabuleiro.",
        "3.`Nc3` `Bg7` 4.`e4` `d6`: as brancas ocupam o centro. O peão de `d6` vigia `e5`, e o peão de `e4` não consegue expulsar o cavalo.",
        "5.`Nf3` `O-O`: o rei está seguro. Agora é hora de atacar o centro.",
      ],
      board: boardAfter("", BLACK),
      demo: demo("", [
        { san: "d4 Nf6 c4 g6", arrows: [{ from: "f8", to: "g7", tone: "hint" }] },
        { san: "Nc3 Bg7 e4 d6", arrows: [{ from: "d6", to: "e5" }] },
        { san: "Nf3 O-O" },
      ]),
    },
    tapIdea(
      "indiarei-centro",
      "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6",
      "Toque nos três peões brancos que formam o centro grande.",
      ["c4", "d4", "e4"],
      "São os peões brancos que já avançaram, lado a lado, no meio do tabuleiro.",
      "`c4`, `d4` e `e4`. Parece muito, mas o bispo de `g7` e o cavalo de `f6` já miram esse centro.",
      "O centro branco",
      "black",
    ),
    nextMove(
      "indiarei-e5",
      KID,
      "Qual lance ataca o centro branco com um peão?",
      ["e5", "Nbd7", "a6", "Bg4"],
      "e5",
      "`e5` ataca `d4` e disputa o centro. O peão parece solto, mas não está.",
      "Atacar o centro",
    ),
    ideaMove(
      "indiarei-nxe4",
      `${KID} e5 dxe5 dxe5 Qxd8 Rxd8 Nxe5`,
      "As brancas trocaram as damas e tomaram o peão de `e5`. Recupere o material agora.",
      "Nxe4",
      "O cavalo de `f6` tapa a diagonal do bispo de `g7`. Tire-o de lá capturando alguma coisa.",
      "Com o cavalo fora de `f6`, o bispo de `g7` ataca o cavalo de `e5`. Se as brancas tomarem o seu cavalo, `Bxe5` recupera a peça, e o material fica igual.",
      "O peão de e5 não estava solto",
    ),
    lineScreen({
      key: "indiarei-linha",
      prompt: "Jogue a Índia do Rei Clássica com as pretas.",
      before: "d4",
      line: "Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7",
      comments: [
        "Desenvolve e vigia `e4`.",
        "Abre `g7` para o bispo.",
        "O bispo vai para a diagonal longa.",
        "Vigia `e5`: o peão de `e4` não pode expulsar o cavalo.",
        "Rei seguro antes da luta.",
        "Ataca o centro.",
        "Mais pressão em `d4`.",
        "As brancas fecharam o centro com `d5`. O cavalo sai do caminho do peão de `f7`.",
      ],
      success: "Centro fechado: agora cada lado ataca no seu flanco.",
      note: "Linha da Índia do Rei",
    }),
    {
      kind: "explain",
      title: "O centro fechado",
      text: "Com o centro travado, ninguém passa pelo meio. Ataque no lado para onde os seus peões apontam.",
      steps: [
        "Os peões pretos de `d6` e `e5` apontam para o lado do rei. É lá que as pretas atacam, com os peões de `f` e `g`.",
        "Os peões brancos de `e4` e `d5` apontam para o lado da dama. As brancas atacam lá, com `b4` e `c5`.",
        "9.`Ne1` `Nd7`: o cavalo de `f6` sai do caminho, e o peão de `f7` fica livre para avançar.",
      ],
      board: boardAfter(KID_CLOSED, BLACK),
      demo: demo(KID_CLOSED, [
        { area: ["d6", "e5"], arrows: [{ from: "e5", to: "g3", tone: "hint" }] },
        { area: ["e4", "d5"], arrows: [{ from: "d5", to: "b7", tone: "hint" }] },
        { san: "Ne1 Nd7" },
      ]),
    },
    ideaMove(
      "indiarei-f5",
      `${KID_CLOSED} Ne1 Nd7 Be3`,
      "Comece o ataque no lado do rei com um peão.",
      "f5",
      "O cavalo saiu de `f6` para abrir caminho a um peão.",
      "`f5` ataca `e4`, a ponta da corrente branca. Depois vêm `f4` e `g5`, rumo ao rei branco.",
      "O ataque das pretas",
    ),
    ideaMove(
      "indiarei-b4",
      KID_CLOSED,
      "Com as brancas: comece o ataque no lado da dama, para onde os seus peões apontam.",
      ["b4", "a3"],
      (m) =>
        m.san === "c5"
          ? "Cedo demais: as pretas trocam em `c5`, e o peão some antes de abrir a coluna. Prepare o avanço com o peão de `b`."
          : `\`${m.san}\` não é o lance. Avance um peão do lado da dama.`,
      (m) =>
        m.san === "b4"
          ? "É o **Ataque Baioneta**. Depois vem `c5`, para abrir a coluna `c` e chegar a `c7`."
          : "`a3` prepara `b4`, e depois vem `c5`, para abrir a coluna `c`.",
      "O ataque das brancas",
    ),
    {
      kind: "explain",
      title: "As variantes",
      text: "As brancas escolhem como montar o centro.",
      steps: [
        "**Sämisch**: 5.`f3`. O peão protege `e4`, e as brancas costumam fazer o roque grande e atacar com `g4` e `h4`.",
        "**Quatro Peões**: 5.`f4`. O maior centro possível. As pretas fazem o roque e atacam a base com `c5`, antes que os peões avancem.",
        "**Fianchetto**: 3.`Nf3` `Bg7` 4.`g3`. O bispo branco também vai para a diagonal longa, e o jogo fica mais lento.",
      ],
      board: boardAfter("d4 Nf6 c4 g6 Nc3 Bg7 e4 d6", BLACK),
      demo: demo("d4 Nf6 c4 g6 Nc3 Bg7 e4 d6", [
        { san: "f3", arrows: [{ from: "f3", to: "e4", tone: "good" }] },
        { from: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6", san: "f4 O-O Nf3 c5", arrows: [{ from: "c5", to: "d4" }] },
        { from: "d4 Nf6 c4 g6", san: "Nf3 Bg7 g3 O-O Bg2", arrows: [{ from: "g2", to: "c6", tone: "hint" }] },
      ]),
    },
    quiz(
      "indiarei-quiz",
      "Por que as pretas deixam as brancas montarem um centro grande?",
      "Para atacá-lo depois, com o rei já seguro",
      ["Porque o centro não importa nessa abertura", "Para trocar as damas cedo"],
      "Ideia da Índia do Rei",
      "O bispo de `g7` e o cavalo de `f6` vigiam o centro de longe, e `e5` ou `c5` o atacam na hora certa.",
    ),
  ],
};

/* ---------- Nimzo-Índia ---------- */

export const lessonNimzo: LessonDef = {
  id: "m9-l17",
  title: "Nimzo-Índia",
  summary: "3...`Bb4`: cravar o cavalo que prepara `e4`.",
  minutes: 6,
  build: () => [
    {
      kind: "explain",
      title: "Por que jogar a Nimzo-Índia",
      text: "A Nimzo-Índia tem o nome de Aron Nimzowitsch, um dos hipermodernos. As pretas não ocupam o centro com peões: elas impedem que as brancas o ocupem, tirando a força do cavalo que prepara `e4`.",
      tip: "Em Partidas famosas, Botvinnik x Capablanca começa com uma Nimzo-Índia.",
      steps: [
        "1.`d4` `Nf6` 2.`c4` `e6`: o peão abre a diagonal do bispo de `f8`.",
        "3.`Nc3`: o cavalo prepara `e4`. Com dois peões no centro, as brancas ficariam muito bem.",
        "As pretas vão atrás desse cavalo, com uma peça que acabou de ganhar caminho.",
      ],
      board: boardAfter("", BLACK),
      demo: demo("", [
        { san: "d4 Nf6 c4 e6", arrows: [{ from: "f8", to: "b4", tone: "hint" }] },
        { san: "Nc3", arrows: [{ from: "c3", to: "e4" }], marks: { e4: "focus" } },
        { marks: { c3: "focus" } },
      ]),
    },
    nextMove(
      "nimzo-bb4",
      "d4 Nf6 c4 e6 Nc3",
      "Qual lance crava o cavalo que prepara `e4`?",
      ["Bb4", "d5", "b6", "Be7"],
      "Bb4",
      "`Bb4` crava o cavalo no rei: ele não pode sair de `c3`, e `e4` fica difícil.",
      "A cravada da Nimzo",
    ),
    ideaMove(
      "nimzo-troca",
      "d4 Nf6 c4 e6 Nc3 Bb4 a3",
      "O peão de `a3` atacou o bispo. O que fazer?",
      "Bxc3+",
      "Recuar perde tempo e desfaz a cravada. Troque o bispo pelo cavalo.",
      "Depois de `bxc3`, as brancas ficam com os dois bispos, mas com peões dobrados na coluna `c`.",
      "Trocar em c3",
    ),
    tapIdea(
      "nimzo-dobrados",
      "d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3",
      "Toque nos peões dobrados das brancas.",
      ["c3", "c4"],
      "Peões dobrados ficam na mesma coluna, um na frente do outro.",
      "Peões dobrados não se protegem e são fáceis de bloquear. As pretas costumam atacar o de `c4` com `b6` e `Ba6`.",
      "Peões dobrados",
    ),
    lineScreen({
      key: "nimzo-linha",
      prompt: "Jogue a Nimzo-Índia com as pretas.",
      before: "d4",
      line: "Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3",
      comments: [
        "Desenvolve e vigia `e4`.",
        "Abre o bispo de `f8`.",
        "Crava o cavalo que prepara `e4`.",
        "Rei seguro.",
        "Ocupa o centro.",
        "Ataca `d4`.",
        "Mais pressão em `d4`.",
        "O bispo foi atacado: troque-o pelo cavalo. Depois de `bxc3`, as brancas ficam com peões dobrados.",
      ],
      success: "É a variante **Rubinstein**, com 4.`e3`. As pretas seguem com `dxc4` e `Qc7`, contra o centro branco.",
      note: "Linha da Nimzo-Índia",
    }),
    {
      kind: "explain",
      title: "As variantes",
      text: "As brancas escolhem como lidar com a cravada.",
      tip: "Em Partidas famosas, a Imortal do Zugzwang, de Nimzowitsch, começa com uma Índia da Dama.",
      steps: [
        "**Clássica**: 4.`Qc2`. Se o bispo trocar em `c3`, a dama retoma, e os peões não dobram.",
        "**Sämisch**: 4.`a3` `Bxc3+` 5.`bxc3`. As brancas aceitam os peões dobrados em troca dos dois bispos.",
        "**Índia da Dama**: 3.`Nf3` em vez de 3.`Nc3`. Sem o cavalo em `c3` não há o que cravar, e as pretas jogam `b6` e `Bb7` para vigiar `e4` de longe.",
      ],
      board: boardAfter("d4 Nf6 c4 e6 Nc3 Bb4", BLACK),
      demo: demo("d4 Nf6 c4 e6 Nc3 Bb4", [
        { san: "Qc2 O-O a3 Bxc3+ Qxc3" },
        { from: "d4 Nf6 c4 e6 Nc3 Bb4", san: "a3 Bxc3+ bxc3", marks: { c3: "focus", c4: "focus" } },
        { from: "d4 Nf6 c4 e6", san: "Nf3 b6 g3 Bb7", arrows: [{ from: "b7", to: "e4" }] },
      ]),
    },
    quiz(
      "nimzo-qc2",
      "Por que as brancas jogam 4.`Qc2` contra a Nimzo-Índia?",
      "Para retomar em c3 com a dama, sem dobrar os peões",
      ["Para defender o peão de d4", "Para ameaçar mate em f7"],
      "A Clássica",
      "Se `Bxc3+`, vem `Qxc3`: a estrutura fica inteira, e as brancas ainda ficam com os dois bispos.",
    ),
    quiz(
      "nimzo-quiz",
      "Por que a Índia da Dama aparece depois de 3.`Nf3`?",
      "Sem cavalo em c3, Bb4 não crava nada",
      ["Porque o bispo de f8 não pode sair", "Porque as brancas ameaçam e5"],
      "Índia da Dama",
      "Então as pretas vigiam `e4` de outro jeito: com `b6` e o bispo em `b7`, na diagonal longa.",
    ),
  ],
};

/* ---------- Grünfeld ---------- */

const GRUN = "d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6";

export const lessonGrunfeld: LessonDef = {
  id: "m9-l18",
  title: "Grünfeld",
  summary: "3...`d5`: deixar as brancas montarem o centro e atacá-lo com peças e peões.",
  minutes: 7,
  build: () => [
    {
      kind: "explain",
      title: "Por que jogar a Grünfeld",
      text: "Ernst Grünfeld a levou aos torneios em 1922. As pretas deixam as brancas montarem um centro com três peões e depois o atacam com o bispo de `g7`, um peão e os cavalos.",
      tip: "Em Partidas famosas, a partida do século, de Fischer aos 13 anos, vira uma Grünfeld.",
      steps: [
        "1.`d4` `Nf6` 2.`c4` `g6`: o bispo vai para `g7`, como na Índia do Rei.",
        "3.`Nc3`: o cavalo prepara `e4`. Na Grünfeld, as pretas não esperam: atacam o centro já, com um peão.",
      ],
      board: boardAfter("", BLACK),
      demo: demo("", [
        { san: "d4 Nf6 c4 g6", arrows: [{ from: "f8", to: "g7", tone: "hint" }] },
        { san: "Nc3", arrows: [{ from: "c3", to: "e4" }] },
      ]),
    },
    nextMove(
      "grunfeld-d5",
      "d4 Nf6 c4 g6 Nc3",
      "Qual lance ataca o centro branco na hora?",
      ["d5", "Bg7", "d6", "c6"],
      "d5",
      "`d5` ataca `c4` e impede `e4` por enquanto. Se as brancas trocarem em `d5`, o cavalo retoma.",
      "O lance da Grünfeld",
    ),
    ideaMove(
      "grunfeld-nxc3",
      "d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4",
      "O peão de `e4` atacou o seu cavalo. Em vez de recuar, troque-o.",
      "Nxc3",
      "Troque o seu cavalo pelo de `c3`.",
      "Depois de `bxc3`, as brancas ficam com `c3`, `d4` e `e4`. É esse centro que as pretas vão atacar.",
      "Trocar em c3",
    ),
    ideaMove(
      "grunfeld-c5",
      "d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4",
      "Ataque `d4` com um peão.",
      "c5",
      "O peão de `c7` alcança uma casa que ataca `d4`.",
      "O peão de `c5` e o bispo de `g7` já atacam `d4`. Depois vem `Nc6`.",
      "Atacar d4",
    ),
    lineScreen({
      key: "grunfeld-linha",
      prompt: "Jogue a Grünfeld da Troca com as pretas.",
      before: "d4",
      line: "Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3 O-O",
      comments: [
        "Desenvolve.",
        "Prepara `Bg7`.",
        "Ataca o centro na hora.",
        "Retoma o peão.",
        "Troca o cavalo atacado e leva um peão branco para `c3`.",
        "O bispo mira `d4` e, atrás dele, `c3` e a torre de `a1`.",
        "Ataca `d4` com um peão.",
        "Mais uma peça contra `d4`.",
        "Rei seguro.",
      ],
      success: "As brancas têm o centro; as pretas, a pressão sobre ele.",
      note: "Linha da Grünfeld",
    }),
    tapIdea(
      "grunfeld-atacantes",
      `${GRUN} Be3 O-O O-O`,
      "Toque nas peças pretas que atacam `d4`.",
      ["c5", "c6", "g7", "d8"],
      "Procure as peças cujas linhas ou saltos chegam a `d4`.",
      "Quatro atacantes: o peão, o cavalo, o bispo e a dama. Se as brancas descuidarem de `d4`, o centro cai.",
      "Pressão em d4",
    ),
    ideaMove(
      "grunfeld-be3",
      GRUN,
      "Com as brancas: `d4` está sob ataque. Defenda-o desenvolvendo uma peça.",
      "Be3",
      "O bispo de `c1` ainda está em casa e alcança uma casa que defende `d4`.",
      "Quatro defensores contra quatro atacantes: o peão de `c3`, o cavalo, a dama e o bispo. O centro aguenta.",
      "Defender d4",
    ),
    {
      kind: "explain",
      title: "As variantes",
      text: "As brancas nem sempre aceitam montar o centro grande.",
      steps: [
        "**Troca**: 4.`cxd5` `Nxd5` 5.`e4`. É a linha que você jogou: as brancas aceitam o desafio.",
        "**Russa**: 4.`Nf3` `Bg7` 5.`Qb3`. A dama ataca `d5` e obriga as pretas a decidir já.",
        "**Com 4.`Bf4`**: o bispo vigia `c7` e o lado da dama. Byrne foi por esse caminho contra Fischer.",
      ],
      board: boardAfter("d4 Nf6 c4 g6 Nc3 d5", BLACK),
      demo: demo("d4 Nf6 c4 g6 Nc3 d5", [
        { san: "cxd5 Nxd5 e4" },
        { from: "d4 Nf6 c4 g6 Nc3 d5", san: "Nf3 Bg7 Qb3", arrows: [{ from: "b3", to: "d5" }] },
        { from: "d4 Nf6 c4 g6 Nc3 d5", san: "Bf4 Bg7 e3 O-O", arrows: [{ from: "f4", to: "c7", tone: "hint" }] },
      ]),
    },
    quiz(
      "grunfeld-quiz",
      "Qual é a ideia da Grünfeld?",
      "Deixar as brancas montarem o centro e atacá-lo com peças e peões",
      ["Fechar o centro e atacar o rei", "Trocar as damas cedo"],
      "Ideia da Grünfeld",
      "Por isso as pretas trocam os cavalos em `c3`: o centro branco fica maior, mas também vira um alvo.",
    ),
  ],
};

/* ---------- Holandesa ---------- */

const STONEWALL = "d4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6";

export const lessonHolandesa: LessonDef = {
  id: "m9-l19",
  title: "Holandesa",
  summary: "1...`f5`: vigiar `e4` com um peão e jogar para atacar.",
  minutes: 6,
  build: () => [
    {
      kind: "explain",
      title: "Por que jogar a Holandesa",
      text: "Na Holandesa, 1...`f5` vigia `e4` com um peão, como a Siciliana vigia `d4` contra 1.`e4`. As pretas ganham espaço no lado do rei e jogam para atacar. O nome vem de Elias Stein, que vivia em Haia e a recomendou num livro de 1789.",
      tip: "Em Partidas famosas, Lasker x Thomas começa com uma Holandesa.",
      steps: [
        "1.`d4` `f5`: o peão vigia `e4`.",
        "O preço: sem o peão de `f7`, a diagonal `e8`-`h5` fica aberta. Uma dama ou um bispo nela chega ao rei preto.",
        "2.`g3` `Nf6` 3.`Bg2`: a resposta mais comum. O bispo de `g2` também disputa `e4`.",
      ],
      board: boardAfter("", BLACK),
      demo: demo("", [
        { san: "d4 f5", arrows: [{ from: "f5", to: "e4" }] },
        { area: ["e8", "f7", "g6", "h5"] },
        { san: "g3 Nf6 Bg2", arrows: [{ from: "g2", to: "e4" }] },
      ]),
    },
    {
      kind: "explain",
      title: "As estruturas",
      text: "As pretas escolhem como montar os peões atrás de `f5`.",
      steps: [
        "**Leningrado**: `g6`, `Bg7` e `d6`. O bispo vai para a diagonal longa, como na Índia do Rei, e depois vem `e5`.",
        "**Stonewall** (muro de pedra): `e6`, `d5` e `c6`. Quatro peões em casas claras seguram `e4`.",
        "**Clássica**: `e6`, `Be7` e `d6`. A dama pode ir de `e8` para `h5`, rumo ao rei branco.",
      ],
      board: boardAfter("d4 f5 g3 Nf6 Bg2", BLACK),
      demo: demo("d4 f5 g3 Nf6 Bg2", [
        { san: "g6 Nf3 Bg7 O-O O-O c4 d6" },
        { from: "d4 f5 g3 Nf6 Bg2", san: "e6 Nf3 d5 O-O Bd6 c4 c6", arrows: [{ from: "d5", to: "e4" }, { from: "f5", to: "e4" }] },
        { from: "d4 f5 g3 Nf6 Bg2", san: "e6 Nf3 Be7 O-O O-O c4 d6 Nc3 Qe8", arrows: [{ from: "e8", to: "h5", tone: "hint" }] },
      ]),
    },
    lineScreen({
      key: "holandesa-leningrado",
      prompt: "Jogue a Holandesa Leningrado com as pretas.",
      before: "d4",
      line: "f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Qe8",
      comments: [
        "Vigia `e4` com um peão.",
        "Desenvolve e vigia `e4` de novo.",
        "Abre `g7` para o bispo.",
        "O bispo vai para a diagonal longa.",
        "Rei seguro: na Holandesa, ele não pode esperar.",
        "Prepara `e5`.",
        "Apoia o avanço `e5`.",
      ],
      success: "O bispo de `g7` da Índia do Rei com o peão de `f5` da Holandesa. Depois vem `e5`.",
      note: "Linha da Leningrado",
    }),
    lineScreen({
      key: "holandesa-stonewall",
      prompt: "Monte o Stonewall com as pretas.",
      before: "d4",
      line: "f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6",
      comments: [
        "Vigia `e4` com um peão.",
        "Desenvolve e vigia `e4` de novo.",
        "Abre o bispo de `f8` e prepara `d5`.",
        "Mais um peão sobre `e4`.",
        "O bispo vigia `e5` e `f4`.",
        "Segura `d5`. O muro está pronto.",
      ],
      success: "Depois vêm o roque e `Qe7`. O cavalo de `f6` pode pular para `e4`, apoiado por dois peões.",
      note: "Linha do Stonewall",
    }),
    tapIdea(
      "holandesa-e5",
      `${STONEWALL} b3 Qe7`,
      "Toque na casa que o muro deixou fraca: nenhum peão preto pode mais vigiá-la.",
      ["e5"],
      "Procure, na frente do muro, uma casa escura que nenhum peão preto alcança.",
      "`e5`. O bispo de `d6` a vigia, mas um cavalo branco ali não pode ser expulso por peão. É o plano das brancas contra o Stonewall.",
      "A casa fraca do Stonewall",
      "black",
    ),
    lineScreen({
      key: "holandesa-armadilha",
      prompt: "Com as brancas: as pretas avançaram os peões do lado do rei e deixaram o rei sem defesa. Dê mate em dois lances.",
      before: "d4 f5 Bg5 h6 Bf4 g5 Bg3 f4 e3 h5 Bd3 Rh6",
      line: "Qxh5+ Rxh5 Bg6#",
      comments: ["Entrega a dama: a torre precisa capturar.", "Mate: o bispo usa a diagonal que o peão de `f7` deixou aberta."],
      mate: true,
      success: "Teed x Delmar, 1896. Os peões de `f`, `g` e `h` avançaram, e nada protegia a diagonal do rei.",
      note: "Armadilha da Holandesa",
    }),
    nextMove(
      "holandesa-staunton",
      "d4 f5",
      "Com as brancas: qual lance oferece um peão para abrir o jogo contra o rei preto?",
      ["e4", "c4", "g3", "Nf3"],
      "e4",
      "É o **Gambito Staunton**. Depois de 2...`fxe4` 3.`Nc3` `Nf6` 4.`Bg5`, as brancas atacam o peão de `e4` e o cavalo que o defende.",
      "Gambito Staunton",
    ),
    quiz(
      "holandesa-quiz",
      "Qual é o risco da Holandesa?",
      "A diagonal e8-h5 fica aberta até o rei preto",
      ["O bispo de c8 fica preso", "As pretas não podem fazer o roque"],
      "Ideia da Holandesa",
      "Sem o peão de `f7`, uma dama ou um bispo em `h5` ou `g6` chega ao rei. Por isso as pretas fazem o roque cedo.",
    ),
  ],
};

/* ---------- Inglesa ---------- */

const ENGLISH = "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2";

export const lessonInglesa: LessonDef = {
  id: "m9-l20",
  title: "Inglesa",
  summary: "1.`c4`: vigiar `d5` pelo lado e desenvolver antes de ocupar o centro.",
  minutes: 6,
  build: () => [
    {
      kind: "explain",
      title: "Por que jogar a Inglesa",
      text: "A Inglesa começa com 1.`c4`. O peão vigia `d5` pelo lado, e as brancas desenvolvem as peças antes de decidir o centro. O nome vem de Howard Staunton, o inglês que a jogou no match contra Saint-Amant, em 1843.",
      steps: [
        "1.`c4`: o peão vigia `d5`, sem ocupar o centro.",
        "1...`e5`: as pretas ocupam o centro. É uma Siciliana com as cores trocadas, e as brancas têm um lance a mais.",
        "O plano: cavalos para fora, bispo em `g2` e roque, sempre de olho em `d5`.",
      ],
      board: boardAfter("", WHITE),
      demo: demo("", [
        { san: "c4", arrows: [{ from: "c4", to: "d5" }] },
        { san: "e5" },
        { marks: { d5: "focus" }, arrows: [{ from: "f1", to: "g2", tone: "hint" }] },
      ]),
    },
    nextMove(
      "inglesa-nc3",
      "c4 e5",
      "Qual lance desenvolve uma peça e vigia `d5`?",
      ["Nc3", "Nf3", "g3", "e3"],
      "Nc3",
      "`Nc3` junta o cavalo ao peão de `c4` sobre `d5`. `Nf3` sai para o lado errado: o peão de `e5` o expulsa com `e4`.",
      "Vigiar d5",
    ),
    nextMove(
      "inglesa-cxd5",
      "c4 e5 Nc3 Nf6 g3 d5",
      "As pretas jogaram `d5`. Qual lance troca o seu peão de lado pelo peão central delas?",
      ["cxd5", "Bg2", "d3", "a3"],
      "cxd5",
      "`cxd5` troca o peão de `c` pelo de `d`. Sem isso, as pretas jogam `d4`, ganham espaço e expulsam o cavalo de `c3`.",
      "Trocar em d5",
    ),
    tapIdea(
      "inglesa-bispo",
      ENGLISH,
      "Toque na peça preta que o bispo de `g2` ataca.",
      ["d5"],
      "Siga a diagonal do bispo a partir de `g2`.",
      "O cavalo de `d5`. Por isso as pretas logo o recuam para `b6`, e o bispo passa a enxergar a diagonal até `b7`.",
      "A diagonal longa",
      "white",
    ),
    lineScreen({
      key: "inglesa-linha",
      prompt: "Jogue a Inglesa com as brancas.",
      before: "",
      line: "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6 O-O Be7 d3",
      comments: [
        "Vigia `d5` pelo lado.",
        "Mais uma peça sobre `d5`.",
        "Prepara `Bg2`.",
        "Troca o peão de lado pelo central.",
        "O bispo ataca o cavalo de `d5` pela diagonal longa.",
        "Ataca o peão de `e5`.",
        "Rei seguro.",
        "Abre o bispo de `c1` e vigia `e4`.",
      ],
      success: "É a estrutura do Dragão, com as cores trocadas e um lance a mais para as brancas.",
      note: "Linha da Inglesa",
    }),
    ideaMove(
      "inglesa-b4",
      "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6 O-O Be7 d3 O-O",
      "Prepare o avanço `b4`, para ganhar espaço no lado da dama.",
      ["a3", "Rb1"],
      (m) =>
        m.san === "b4"
          ? "Ainda não: `b4` sem apoio entrega o peão para o bispo de `e7` ou o cavalo de `c6`."
          : `\`${m.san}\` não prepara \`b4\`. O peão precisa de apoio: de outro peão ou de uma torre.`,
      (m) =>
        m.san === "a3"
          ? "Com `a3`, o peão de `b` avança apoiado. Depois vêm `b4` e `Bb2`."
          : "Com a torre em `b1`, o peão de `b` avança apoiado, e a coluna fica pronta para ela quando se abrir.",
      "Preparar b4",
    ),
    {
      kind: "explain",
      title: "As variantes",
      text: "As pretas têm outras respostas a 1.`c4`, e as brancas podem chegar à Inglesa por outro caminho.",
      steps: [
        "**Simétrica**: 1...`c5`. As pretas copiam, e as duas estruturas ficam iguais. Os lados disputam `d5` e `d4` com calma.",
        "**Anglo-Índia**: 1...`Nf6`. As pretas esperam para decidir; a partida pode virar Nimzo-Índia, Índia do Rei ou Gambito da Dama.",
        "**Réti**: 1.`Nf3` `d5` 2.`c4`. O cavalo sai antes, e o peão de `c4` ataca `d5` na hora.",
      ],
      board: boardAfter("", WHITE),
      demo: demo("", [
        { san: "c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7" },
        { from: "", san: "c4 Nf6 Nc3 e6" },
        { from: "", san: "Nf3 d5 c4", arrows: [{ from: "c4", to: "d5" }] },
      ]),
    },
    quiz(
      "inglesa-quiz",
      "Qual é a ideia de 1.`c4`?",
      "Vigiar d5 pelo lado e desenvolver as peças antes de ocupar o centro",
      ["Atacar o rei preto logo cedo", "Preparar o roque grande"],
      "Ideia da Inglesa",
      "O centro vem depois, com `d4` ou `d3` e `e4`, quando as peças já estão prontas.",
    ),
  ],
};
