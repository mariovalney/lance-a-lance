import type { LessonDef, MoveInfo, Screen } from "@/content/types";
import { boardFor } from "@/content/lib/positions";
import { puzzleRounds } from "@/content/lib/puzzles";
import { boardAfter, demo, fenAfter, ideaMove, lastOf, lineScreen, quiz } from "@/content/lib/openings";
import { load, uciOf } from "@/lib/chess/game";
import { readMove } from "@shared/notation";
import { pick, pickDistinct, shuffle } from "@/lib/random";
import type { Square } from "@/lib/chess/squares";

/* Module 12: how a game goes, from the first move to the end, and how players talk about it. */

const WHITE = { orientation: "white" } as const;

/** A choice drawn from a pool, keeping only items whose answers differ. */
function distinctAnswers<T extends { a: string }>(pool: T[], n: number): T[] {
  for (let guard = 0; guard < 50; guard++) {
    const items = pickDistinct(pool, n);
    if (new Set(items.map((i) => i.a)).size === n) return items;
  }
  return pickDistinct(pool, n);
}

/** UCI moves of a line in SAN played from a FEN. */
function lineFrom(fen: string, sans: string[]): string[] {
  const game = load(fen);
  return sans.map((san) => uciOf(game.move(san)));
}

/* ---------- 12.1 as fases da partida ---------- */

const SICILIAN_OPEN = "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3";
const KID_CLOSED = "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7";
const ITALIAN_CASTLED = "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O";
const PAWN_ENDING = "8/4kp2/6p1/1P6/8/6P1/5PK1/8 w - - 0 1";

const PHASES = ["Abertura", "Meio-jogo", "Final"];

interface Phase {
  id: string;
  a: string;
  moves?: string;
  fen?: string;
  explain: string;
}

const PHASE_POOL: Phase[] = [
  {
    id: "italiana",
    a: "Abertura",
    moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6",
    explain: "Abertura: as peças ainda estão saindo de casa, e os dois reis estão no meio.",
  },
  {
    id: "gambito-dama",
    a: "Abertura",
    moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7",
    explain: "Abertura: os dois lados ainda tiram peças de casa, e ninguém fez o roque.",
  },
  {
    id: "italiana-meio",
    a: "Meio-jogo",
    moves: `${ITALIAN_CASTLED} Re1 a6 Bb3 Ba7 h3 h6 Nbd2 Re8 Nf1 Be6 Ng3 Qd7 Nh4 Bxb3 axb3 Rad8 Qf3 Kh7 Nhf5`,
    explain: "Meio-jogo: tudo desenvolvido, os reis rocados, e as peças brancas já apontam para o rei preto.",
  },
  {
    id: "carlsbad",
    a: "Meio-jogo",
    moves: "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Nbd7 Qc2 Re8 Nge2 Nf8 O-O c6 Rab1",
    explain: "Meio-jogo: as peças estão fora de casa, as damas no tabuleiro, e as torres já escolhem colunas.",
  },
  {
    id: "torres",
    a: "Final",
    fen: "8/5pk1/6p1/1P6/8/6P1/r4PK1/1R6 w - - 0 1",
    explain: "Final: uma torre para cada lado, sem damas e com poucos peões.",
  },
  {
    id: "menores",
    a: "Final",
    fen: "8/3b1pk1/6p1/8/8/2N3P1/5PK1/8 w - - 0 1",
    explain: "Final: um cavalo contra um bispo e poucos peões.",
  },
];

function phaseRound(p: Phase): Screen {
  const fen = p.fen ?? fenAfter(p.moves!);
  return {
    kind: "choice",
    key: `fase:${p.id}`,
    prompt: "Em que fase está a partida?",
    board: boardFor(fen, p.moves ? { lastMove: lastOf(p.moves) } : {}),
    options: PHASES.map((t) => ({ id: t, label: t })),
    correct: p.a,
    explain: p.explain,
    mistakeNote: "Reconhecer a fase",
  };
}

export const lessonFases: LessonDef = {
  id: "m12-l1",
  title: "As fases da partida",
  summary: "Abertura, meio-jogo e final: o que cada fase pede.",
  minutes: 5,
  build: () => [
    {
      kind: "explain",
      title: "As três fases",
      text: "Os jogadores dividem a partida em três fases, e cada uma pede outra coisa. Você vai ouvir \"saí da teoria\" e \"fui para o final com um peão a mais\".",
      steps: [
        "**Abertura**: mais ou menos os 10 ou 15 primeiros lances. Os dois lados tiram as peças de casa e fazem o roque. Os lances que os livros recomendam formam a **teoria**.",
        "**Meio-jogo**: as peças estão fora de casa e começa a luta. Cada lado escolhe um **plano**: aqui as pretas atacam na ala do rei, e as brancas na ala da dama.",
        "**Final**: sobram poucas peças, quase sempre sem as damas. O rei sai do abrigo e vai para o centro, e os peões correm para virar dama.",
      ],
      board: boardAfter("", WHITE),
      demo: [
        ...demo("", [
          { san: SICILIAN_OPEN },
          {
            from: KID_CLOSED,
            arrows: [
              { from: "f7", to: "f5", tone: "hint" },
              { from: "c4", to: "c5", tone: "hint" },
            ],
          },
        ]),
        {
          fen: "8/pp3k2/6p1/8/8/6P1/PP3K2/8 w - - 0 1",
          moves: ["f2e3", "f7e6"],
          arrows: [
            { from: "e3", to: "d4", tone: "good" },
            { from: "e6", to: "d5", tone: "good" },
          ],
        },
      ],
    },
    ...shuffle(PHASES.map((ph) => pick(PHASE_POOL.filter((p) => p.a === ph)))).map(phaseRound),
    quiz(
      "fases-teoria",
      "Na revisão do chess.com, seus 7 primeiros lances aparecem como **Book** (teórico), e o oitavo não. Os jogadores dizem que você **saiu da teoria**. O que aconteceu no lance 8?",
      "Você jogou um lance que os livros de abertura não trazem",
      ["Você cometeu um erro", "A partida entrou no final", "Você perdeu o direito ao roque"],
      "Sair da teoria",
      "Fora da teoria, o lance pode ser bom ou ruim. Dali em diante, você pensa por conta própria.",
    ),
    {
      kind: "tapAll",
      key: "fases-torres",
      prompt: "No fim da abertura, os jogadores querem **conectar as torres**: nada entre elas, para que uma defenda a outra. Toque nas peças brancas que ainda estão no caminho.",
      board: boardFor(fenAfter(ITALIAN_CASTLED), { lastMove: lastOf(ITALIAN_CASTLED), ...WHITE }),
      targets: ["b1", "c1", "d1"],
      wrong: (sq) =>
        sq === "a1" || sq === "f1"
          ? "Essa é uma das torres."
          : sq === "e1"
            ? "`e1` já está livre."
            : `\`${sq}\` não fica entre as torres de \`a1\` e \`f1\`.`,
      success: "O cavalo, o bispo e a dama. Quando os três saírem da primeira fileira, as torres se enxergam.",
      mistakeNote: "Conectar as torres",
    },
    {
      kind: "move",
      key: "fases-rei-ativo",
      prompt: "Final de peões. Leve o rei branco um passo mais perto do centro.",
      board: boardFor(PAWN_ENDING),
      accept: (m) => m.san === "Kf3",
      solution: "g2f3",
      wrong: (m) => `\`${m.san}\` (${readMove(m)}) não aproxima o rei do centro. As casas do meio são \`d4\`, \`e4\`, \`d5\` e \`e5\`.`,
      success: "De `f3`, o rei vai para `e4` e depois ataca os peões pretos ou apoia o peão de `b5`.",
      mistakeNote: "Rei ativo no final",
    },
    {
      kind: "tap",
      key: "fases-passado",
      prompt: "Toque no **peão passado** das brancas, o que nenhum peão preto consegue parar.",
      board: boardFor(PAWN_ENDING),
      targets: ["b5"],
      wrong: (sq) =>
        load(PAWN_ENDING).get(sq)?.type === "p" && load(PAWN_ENDING).get(sq)?.color === "w"
          ? "Esse peão tem um peão preto na frente ou numa coluna vizinha."
          : "Procure entre os peões brancos.",
      success: "`b5`. Um ditado antigo diz: peão passado é para ser empurrado.",
      reveal: { b5: "hint" },
      mistakeNote: "Peão passado",
    },
  ],
};

/* ---------- 12.2 qual é a ideia? ---------- */

interface Idea {
  id: string;
  before: string;
  /** The side that played the last move. */
  mover: "brancas" | "pretas";
  correct: string;
  others: string[];
  explain: string;
}

const IDEAS: Idea[] = [
  {
    id: "c3",
    before: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3",
    mover: "brancas",
    correct: "Preparar `d4`, com dois peões no centro",
    others: ["Defender o peão de `e4`", "Abrir a coluna `c` para a torre", "Preparar o roque"],
    explain: "O peão de `c3` apoia `d4`. Se as pretas trocarem em `d4`, as brancas retomam com peão e ficam com o centro.",
  },
  {
    id: "Ba7",
    before: `${ITALIAN_CASTLED} Re1 a6 Bb3 Ba7`,
    mover: "pretas",
    correct: "Tirar o bispo do alcance de `d4` e `b4`, sem sair da diagonal de `f2`",
    others: ["Defender o peão de `e5`", "Preparar o roque", "Abrir a coluna `a` para a torre"],
    explain: "Em `c5`, o bispo perderia um tempo com `d4` ou `b4`. Em `a7`, nenhum peão o alcança, e ele continua mirando `f2`.",
  },
  {
    id: "Bb4",
    before: "d4 Nf6 c4 e6 Nc3 Bb4",
    mover: "pretas",
    correct: "Cravar o cavalo de `c3`, que vigia `e4`",
    others: ["Atacar o peão de `d4`", "Defender o cavalo de `f6`", "Abrir a coluna `b`"],
    explain: "Cravado, o cavalo não pode sair de `c3`, nem para tomar em `e4`. É a ideia da Nimzo-Índia: brigar por `e4` com as peças.",
  },
  {
    id: "Bb5",
    before: "e4 e5 Nf3 Nc6 Bb5",
    mover: "brancas",
    correct: "Pressionar o cavalo de `c6`, que defende `e5`",
    others: ["Dar xeque no rei", "Proteger o peão de `e4`", "Preparar o roque grande"],
    explain: "Se o cavalo de `c6` sumir, o peão de `e5` fica sem defensor. É a ideia da Espanhola.",
  },
];

function ideaRound(it: Idea): Screen {
  const fen = fenAfter(it.before);
  const me = it.mover === "brancas" ? "pretas" : "brancas";
  const san = it.before.split(" ").pop();
  return {
    kind: "choice",
    key: `ideia:${it.id}`,
    prompt: `Você joga de ${me}. As ${it.mover} jogaram \`${san}\`. Qual é a ideia?`,
    board: boardFor(fen, { lastMove: lastOf(it.before) }),
    options: shuffle([it.correct, ...it.others]).map((t) => ({ id: t, label: t })),
    correct: it.correct,
    explain: it.explain,
    mistakeNote: `A ideia de \`${san}\``,
  };
}

const TWO_KNIGHTS = "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5";
const RUY_CLOSED = "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O";
const KNIGHT_E1: Square[] = ["c2", "d3", "f3", "g2"];

export const lessonIdeia: LessonDef = {
  id: "m12-l2",
  title: "Qual é a ideia?",
  summary: "Leia o que cada lance quer: atacar, chegar a uma casa ou impedir algo.",
  minutes: 6,
  build: () => [
    {
      kind: "explain",
      title: "A ideia de um lance",
      text: "Os jogadores falam assim: \"o cavalo tem a ideia de ir para `f5`\", \"esse lance impede o `Bg4`\". Quando o adversário jogar, pergunte o que o lance quer. A resposta quase nunca é \"nada\".",
      steps: [
        "Veja o que a peça ataca da casa nova. Aqui a dama preta ataca o peão de `b2`.",
        "Veja para onde a peça quer ir. Um cavalo em `d2` pode estar só a caminho de outra casa: é uma **manobra**, uma viagem de vários lances, aqui até `f5`.",
        "Veja o que o lance impede. Tirar uma casa ou um golpe do adversário antes que ele aconteça é **profilaxia**. Aqui `a6` tira a casa `b5` das peças brancas.",
      ],
      board: boardAfter("d4 d5 Bf4 c5 e3", { orientation: "black" }),
      demo: demo("d4 d5 Bf4 c5 e3", [
        { san: "Qb6", arrows: [{ from: "b6", to: "b2" }] },
        {
          from: `${ITALIAN_CASTLED} Re1 a6 Bb3 Ba7 h3 h6`,
          san: "Nbd2",
          arrows: [
            { from: "d2", to: "f1", tone: "hint" },
            { from: "f1", to: "g3", tone: "hint" },
            { from: "g3", to: "f5", tone: "hint" },
          ],
        },
        { from: SICILIAN_OPEN, san: "a6", marks: { b5: "focus" } },
      ]),
    },
    ...pickDistinct(IDEAS, 3).map(ideaRound),
    {
      kind: "tap",
      key: "ideia-manobra",
      prompt: "As brancas atacam na ala da dama, com o avanço `c5`. Para que casa o cavalo de `e1` quer ir?",
      board: boardFor(fenAfter(`${KID_CLOSED} Ne1`), { lastMove: lastOf(`${KID_CLOSED} Ne1`) }),
      targets: ["d3"],
      wrong: (sq) =>
        sq === "f3"
          ? "Ele acabou de sair de `f3`."
          : KNIGHT_E1.includes(sq)
            ? "Dali, o cavalo não ajuda o avanço `c5`."
            : "O cavalo de `e1` só alcança `c2`, `d3`, `f3` e `g2`.",
      success: "`d3`. Dali o cavalo apoia `c5`, e o peão de `f2` fica livre para ir a `f3` e segurar `e4`.",
      reveal: { d3: "hint" },
      mistakeNote: "Para onde vai o cavalo",
    },
    ideaMove(
      "ideia-d5",
      TWO_KNIGHTS,
      "Você joga de pretas. O cavalo de `g5` e o bispo de `c4` miram o mesmo peão, em `f7`. Impeça a ideia.",
      "d5",
      (m: MoveInfo) =>
        m.san === "Nd5"
          ? "O cavalo fecha a diagonal, mas o peão de `e4` toma ele."
          : `\`${m.san}\` (${readMove(m)}) deixa a diagonal do bispo de \`c4\` aberta, e as brancas ficam com vantagem.`,
      "`d5` corta a linha do bispo até `f7`. Depois de `exd5`, as pretas atacam o bispo com `Na5`, mesmo com um peão a menos.",
      "Impedir o ataque em f7",
    ),
    ideaMove(
      "ideia-h3",
      RUY_CLOSED,
      "As pretas querem `Bg4`, cravando o cavalo de `f3`. Faça um lance de profilaxia: tire essa casa do bispo.",
      "h3",
      "O bispo ainda chega a `g4`.",
      "`h3` é o lance mais jogado aqui, na Espanhola Fechada. Agora as brancas preparam `d4` sem a cravada.",
      "Profilaxia",
    ),
  ],
};

/* ---------- 12.3 avaliar a posição ---------- */

const VERDICTS = ["Igual", "As brancas estão melhor", "As pretas estão melhor", "As brancas estão ganhando", "As pretas estão ganhando"];

interface Bar {
  v: string;
  a: string;
  explain: string;
}

const BARS: Bar[] = [
  { v: "+0.2", a: "Igual", explain: "Perto de `0`: ninguém tem uma vantagem que dê para usar." },
  { v: "-0.1", a: "Igual", explain: "Perto de `0`: ninguém tem uma vantagem que dê para usar." },
  { v: "+1.1", a: "As brancas estão melhor", explain: "Cerca de um peão: as brancas estão melhor, mas ainda falta muito para ganhar." },
  { v: "-0.9", a: "As pretas estão melhor", explain: "Cerca de um peão para as pretas: vantagem, mas ainda falta muito para ganhar." },
  { v: "+4.5", a: "As brancas estão ganhando", explain: "Mais que uma peça a mais: a vantagem basta para vencer." },
  { v: "-3.6", a: "As pretas estão ganhando", explain: "Mais que uma peça a mais para as pretas: a vantagem basta para vencer." },
  { v: "-M3", a: "As pretas estão ganhando", explain: "`M` é mate à vista, e o sinal de menos diz que o mate é das pretas." },
];

function barRound(b: Bar): Screen {
  return {
    kind: "choice",
    key: `barra:${b.v}`,
    prompt: `A barra de avaliação mostra \`${b.v}\`. Como os jogadores falam dessa posição?`,
    options: VERDICTS.map((t) => ({ id: t, label: t })),
    correct: b.a,
    explain: b.explain,
    mistakeNote: `Avaliação \`${b.v}\``,
  };
}

interface Kind {
  id: string;
  a: "Aguda" | "Calma";
  moves: string;
  explain: string;
}

const KINDS: Kind[] = [
  {
    id: "dragao",
    a: "Aguda",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5 h4 h5",
    explain: "Roques em alas opostas: as brancas vão atrás do rei preto pela coluna `h`, e as pretas atrás do branco pela coluna `c`.",
  },
  {
    id: "fried-liver",
    a: "Aguda",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3",
    explain: "O rei preto está no meio do tabuleiro, cercado de peças brancas. Um erro de qualquer lado decide.",
  },
  {
    id: "berlim",
    a: "Calma",
    moves: "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8",
    explain: "Sem damas e sem ameaças. A luta é lenta, por casas e pequenas vantagens.",
  },
  {
    id: "london",
    a: "Calma",
    moves: "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3",
    explain: "Os dois reis estão seguros, e nenhum lado tem ameaça. Dá tempo de montar um plano.",
  },
];

function kindRound(k: Kind): Screen {
  return {
    kind: "choice",
    key: `tipo:${k.id}`,
    prompt: "Esta posição é aguda ou calma?",
    board: boardFor(fenAfter(k.moves), { lastMove: lastOf(k.moves) }),
    options: [
      { id: "Aguda", label: "Aguda" },
      { id: "Calma", label: "Calma" },
    ],
    correct: k.a,
    explain: k.explain,
    mistakeNote: "Aguda ou calma",
  };
}

interface Scene {
  id: string;
  scene: string;
  a: string;
  explain: string;
}

const SCENE_TERMS = ["Ele tem a iniciativa", "Você tem contrajogo", "Você tem compensação", "A posição é calma"];

const SCENES: Scene[] = [
  {
    id: "iniciativa",
    scene: "Seu adversário faz uma ameaça atrás da outra, e você só consegue responder.",
    a: "Ele tem a iniciativa",
    explain: "Quem faz as ameaças tem a iniciativa. Para tomá-la de volta, você precisa de um lance que defenda e ameace ao mesmo tempo.",
  },
  {
    id: "contrajogo",
    scene: "Você está sendo atacado na ala do rei, mas abriu a coluna `c` e ameaça o rei dele.",
    a: "Você tem contrajogo",
    explain: "Com contrajogo, o adversário também precisa se defender, e não pode só atacar.",
  },
  {
    id: "compensacao",
    scene: "Você deu um peão, mas suas peças saíram antes, e o rei dele ficou no centro.",
    a: "Você tem compensação",
    explain: "O peão a menos foi trocado por tempo e ataque. Se a compensação acabar, sobra só o peão a menos.",
  },
];

function sceneRound(s: Scene): Screen {
  return {
    kind: "choice",
    key: `cena:${s.id}`,
    prompt: `${s.scene} Como os jogadores dizem isso?`,
    options: SCENE_TERMS.map((t) => ({ id: t, label: t })),
    correct: s.a,
    explain: s.explain,
    mistakeNote: "Iniciativa, contrajogo e compensação",
  };
}

const NAJDORF_ENGLISH = "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7";
const EXCHANGE_SLAV = "d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 Nc6 Bf4 Bf5 e3 e6";
const EVANS = "e4 e5 Nf3 Nc6 Bc4 Bc5";
const MORRA = "e4 c5 d4 cxd4 c3 dxc3 Nxc3";

export const lessonAvaliar: LessonDef = {
  id: "m12-l3",
  title: "Avaliar a posição",
  summary: "Igual, melhor ou ganhando; agudo ou calmo; iniciativa, contrajogo e compensação.",
  minutes: 6,
  build: () => [
    {
      kind: "explain",
      title: "Quem está melhor",
      text: "Os jogadores resumem a posição em poucas palavras, ligadas ao número da barra de avaliação (lição 4.4).",
      steps: [
        "**Igual**: ninguém tem uma vantagem que dê para usar. A barra fica perto de `0`.",
        "**Melhor**: um lado tem algo a mais, como um peão ou peças mais ativas. A barra marca por volta de `+1` ou `-1`, e ainda falta muito para ganhar.",
        "**Ganhando**: a vantagem já basta para vencer. Uma peça a mais (`+3` ou mais) ou um mate à vista (`M`).",
      ],
    },
    ...distinctAnswers(BARS, 2).map(barRound),
    {
      kind: "explain",
      title: "Agudo ou calmo",
      text: "Além de quem está melhor, conta o tipo de jogo.",
      steps: [
        "**Agudo**: há ameaças dos dois lados ou um rei exposto. Aqui os roques estão em alas opostas, e os peões avançam contra o rei adversário. Um lance errado decide.",
        "**Calmo**: ninguém ameaça nada, e os peões estão travados. A luta é por casas boas e pequenas vantagens, e dá tempo de pensar num plano.",
      ],
      board: boardAfter(NAJDORF_ENGLISH, WHITE),
      demo: demo(NAJDORF_ENGLISH, [
        {
          san: "g4 b5 g5 b4",
          arrows: [
            { from: "g5", to: "f6" },
            { from: "b4", to: "c3" },
          ],
        },
        { from: EXCHANGE_SLAV, area: ["d4", "d5"] },
      ]),
    },
    ...shuffle([pick(KINDS.filter((k) => k.a === "Aguda")), pick(KINDS.filter((k) => k.a === "Calma"))]).map(kindRound),
    {
      kind: "explain",
      title: "Quem manda no jogo",
      text: "Os jogadores também dizem quem está pressionando, e com o quê.",
      steps: [
        "**Compensação**: material a menos, mas algo em troca. No Gambito Evans, as brancas dão o peão de `b4` e ganham tempo para montar o centro.",
        "**Iniciativa**: quem tem a iniciativa faz as ameaças, e o outro só responde. Aqui as brancas atacam `e5` e miram `f7`.",
        "**Contrajogo**: quem se defende cria as próprias ameaças. Com `d5`, as pretas devolvem o peão e atacam o bispo de `c4`.",
      ],
      board: boardAfter(EVANS, WHITE),
      demo: demo(EVANS, [
        { san: "b4 Bxb4 c3 Ba5 d4", area: ["d4", "e4"] },
        {
          arrows: [
            { from: "d4", to: "e5" },
            { from: "c4", to: "f7" },
          ],
        },
        {
          san: "exd4 O-O Nge7 cxd4 d5",
          arrows: [
            { from: "d5", to: "c4" },
            { from: "d5", to: "e4" },
          ],
        },
      ]),
    },
    {
      kind: "choice",
      key: "avaliar-morra",
      prompt: "No Gambito Morra, as brancas deram um peão, e a barra marca perto de `0`. O que elas têm em troca?",
      board: boardFor(fenAfter(MORRA), { lastMove: lastOf(MORRA) }),
      options: shuffle(["Peças saindo mais rápido e colunas abertas", "Mais material", "Um peão passado", "Um rei mais seguro"]).map((t) => ({ id: t, label: t })),
      correct: "Peças saindo mais rápido e colunas abertas",
      explain: "É a **compensação** do Morra: as colunas `c` e `d` estão abertas, e as peças brancas saem antes das pretas.",
      mistakeNote: "Compensação",
    },
    ...pickDistinct(SCENES, 2).map(sceneRound),
  ],
};

/* ---------- 12.4 uma partida do começo ao fim ---------- */

const ACT1 = "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3";
const ACT2_BEFORE = `${ACT1} h6`;
const ACT2 = "Nbd2 Re8 Nf1 Be6 Ng3 Qd7 Nh4 Bxb3 axb3 Rad8 Qf3 Kh7 Nhf5";
const BLUNDER = `${ACT2_BEFORE} ${ACT2} g6`;
const CONVERT = `${BLUNDER} Nxh6 Ng8 Nxg8 Kxg8`;
const OUTSIDE_PAWN = "8/5p2/6p1/4k2p/P6P/4K1P1/5P2/8 w - - 0 1";
const ENDING = "a5 Kd5 a6 Kc6 Ke4 Kb6 Ke5 Kxa6 Kf6 Kb5 Kxf7".split(" ");
const ENDING_COMMENTS = [
  "O peão passado afastado avança, e o rei preto precisa ir atrás dele.",
  "Mais um passo: quanto mais o peão anda, mais longe o rei preto vai.",
  "Enquanto o rei preto cuida do peão de `a`, o rei branco vai para o outro lado.",
  "Ele entra pela casa que o rei preto deixou.",
  "O peão de `a` caiu, mas levou o rei preto para longe. Agora o rei branco ataca `f7`.",
  "Depois vêm `g6` e `h5`, e os peões brancos ficam livres para virar dama.",
];

export const lessonPartida: LessonDef = {
  id: "m12-l4",
  title: "Uma partida do começo ao fim",
  summary: "Uma partida de exemplo, em atos: abertura, manobra, o erro e o final.",
  minutes: 9,
  build: () => [
    {
      kind: "explain",
      title: "Uma partida inteira",
      text: "Uma partida de exemplo, do primeiro lance ao fim, com você nas brancas. A cada ato, faça as perguntas das lições anteriores.",
      steps: ["Em que fase está a partida?", "Qual é a ideia do último lance dele, e qual é a do seu?", "Quem está melhor, e por quê?"],
      board: boardAfter("", WHITE),
    },
    lineScreen({
      key: "partida-abertura",
      prompt: "Ato 1, a abertura. Jogue uma Italiana com as brancas.",
      before: "",
      line: ACT1,
      comments: [
        "Ocupa o centro e abre caminho para a dama e o bispo.",
        "Desenvolve e ataca `e5`.",
        "O bispo mira `f7`, a casa mais fraca das pretas.",
        "Prepara `d4`.",
        "Segura `e4` sem pressa. Esta é a **Giuoco Pianissimo**, \"jogo bem calmo\" em italiano.",
        "Rei seguro.",
        "A torre vai para a coluna `e` e reforça `e4`.",
        "O bispo recua antes que `b5` o ataque com ganho de tempo.",
        "**Profilaxia**: tira a casa `g4` do bispo e do cavalo pretos.",
      ],
      success: "Até aqui é a teoria da Giuoco Pianissimo: tudo desenvolvido e os reis rocados.",
      note: "Ato 1: a abertura",
    }),
    {
      kind: "tap",
      key: "partida-f5",
      prompt: "Ato 2, o meio-jogo. O cavalo de `b1` vai fazer uma **manobra** até `g3`, passando por `d2` e `f1`. De `g3`, para que casa perto do rei preto ele quer pular?",
      board: boardFor(fenAfter(ACT2_BEFORE), { lastMove: lastOf(ACT2_BEFORE) }),
      targets: ["f5"],
      wrong: (sq) =>
        sq === "h5"
          ? "Em `h5`, o cavalo de `f6` o troca na hora."
          : "De `g3`, o cavalo alcança `e2`, `f1`, `f5`, `h1` e `h5`. Procure a casa mais perto do roque preto.",
      success: "`f5`. Dali o cavalo ataca `h6`, `g7` e `d6`, e só o peão de `g7` consegue expulsá-lo: `g6`, que enfraquece o roque.",
      reveal: { f5: "hint" },
      mistakeNote: "O destino da manobra",
    },
    lineScreen({
      key: "partida-manobra",
      prompt: "Faça a manobra e leve as peças para a ala do rei.",
      before: ACT2_BEFORE,
      line: ACT2,
      comments: [
        "Começa a manobra.",
        "O cavalo segue o caminho e libera o bispo de `c1`.",
        "Chegou. Agora ele mira `f5` e `h5`.",
        "O outro cavalo também vai para `f5`.",
        "Retomar com o peão de `a` abre a coluna `a` para a torre.",
        "A dama entra no ataque e apoia `f5`.",
        "O cavalo chega a `f5`. As brancas têm a **iniciativa**: as pretas precisam reagir.",
      ],
      success: "Os cavalos e a dama miram o rei preto.",
      note: "Ato 2: a manobra",
    }),
    ideaMove(
      "partida-capivarada",
      BLUNDER,
      "As pretas jogaram `g6` para expulsar o cavalo. Foi uma **capivarada**. Puna o erro.",
      ["Nxh6", "Bxh6"],
      (m: MoveInfo) =>
        m.from === "f5"
          ? `\`${m.san}\` salva o cavalo, mas deixa passar a chance. O peão de \`h6\` ficou só com o rei para defendê-lo.`
          : "O cavalo de `f5` está atacado, e o peão de `h6` ficou só com o rei para defendê-lo.",
      (m: MoveInfo) =>
        m.san === "Nxh6"
          ? "O cavalo foge comendo um peão. O rei não pode retomar: o bispo de `c1` vigia `h6`."
          : "O bispo toma o peão, e o ataque continua. `Nxh6` também servia: o cavalo sai do ataque comendo.",
      "Punir a capivarada",
    ),
    {
      kind: "choice",
      key: "partida-converter",
      prompt: "As brancas ficaram com um peão a mais, e a barra marca cerca de `+2.7`. Agora é preciso **converter a vantagem**. O que isso quer dizer?",
      board: boardFor(fenAfter(CONVERT), { lastMove: lastOf(CONVERT) }),
      options: shuffle([
        "Levar a vantagem até a vitória, sem dar chances",
        "Trocar a vantagem por um ataque",
        "Devolver o peão para ficar seguro",
        "Oferecer empate",
      ]).map((t) => ({ id: t, label: t })),
      correct: "Levar a vantagem até a vitória, sem dar chances",
      explain: "Um caminho comum: trocar peças até um final com o peão a mais, onde o adversário tem pouco contrajogo.",
      mistakeNote: "Converter a vantagem",
    },
    {
      kind: "sequence",
      key: "partida-final",
      prompt: "Ato 3, o final. Um final típico depois de muitas trocas: as brancas têm um peão a mais, o de `a`, longe dos outros. É um **peão passado afastado**. Jogue o plano.",
      board: boardFor(OUTSIDE_PAWN),
      line: lineFrom(OUTSIDE_PAWN, ENDING),
      comments: ENDING_COMMENTS,
      wrong: (m, i) => `\`${m.san}\` não é o lance do plano. O próximo é \`${ENDING[i * 2]}\`: ${ENDING_COMMENTS[i]}`,
      success: "Esse é o plano do peão passado afastado: ele desvia o rei adversário, e o seu rei come os peões do outro lado. Aqui as pretas costumam abandonar.",
      mistakeNote: "Ato 3: o final",
    },
  ],
};

/* ---------- 12.5 jogando online ---------- */

const PACES = ["Bullet", "Blitz", "Rápida", "Clássica"];

interface Pace {
  tc: string;
  a: string;
  explain: string;
}

const PACE_POOL: Pace[] = [
  { tc: "1+0", a: "Bullet", explain: "Um minuto para cada um: bullet." },
  { tc: "2+1", a: "Bullet", explain: "2 minutos mais 40 × 1 segundo dá 2 minutos e 40 segundos: ainda bullet." },
  { tc: "3+2", a: "Blitz", explain: "3 minutos mais 40 × 2 segundos dá 4 minutos e 20 segundos: blitz." },
  { tc: "5+0", a: "Blitz", explain: "5 minutos para cada um: blitz." },
  { tc: "10+0", a: "Rápida", explain: "10 minutos para cada um: rápida." },
  { tc: "15+10", a: "Rápida", explain: "15 minutos mais 40 × 10 segundos dá 21 minutos e 40 segundos: rápida." },
];

function paceRound(p: Pace): Screen {
  return {
    kind: "choice",
    key: `ritmo:${p.tc}`,
    prompt: `Uma partida \`${p.tc}\` no Lichess é de que ritmo?`,
    options: PACES.map((t) => ({ id: t, label: t })),
    correct: p.a,
    explain: p.explain,
    mistakeNote: `O ritmo \`${p.tc}\``,
  };
}

interface Flag {
  id: string;
  fen: string;
  a: string;
  explain: string;
}

const FLAG_RESULTS = ["Você perde", "Empate", "Você ganha"];

const FLAGS: Flag[] = [
  {
    id: "rei",
    fen: "8/8/4k3/8/8/2Q5/5PK1/8 w - - 0 1",
    a: "Empate",
    explain: "As pretas só têm o rei e nunca conseguiriam dar mate. Quando o tempo acaba e o adversário não tem como dar mate, é empate.",
  },
  {
    id: "peao",
    fen: "8/p7/4k3/8/8/2Q5/5PK1/8 w - - 0 1",
    a: "Você perde",
    explain: "O peão preto ainda pode virar dama, então existe algum jeito de as pretas darem mate. Com o tempo esgotado, você perde.",
  },
];

function flagRound(f: Flag): Screen {
  return {
    kind: "choice",
    key: `bandeira:${f.id}`,
    prompt: "Você joga de brancas, e o seu tempo acabou nesta posição. Qual é o resultado?",
    board: boardFor(f.fen),
    options: FLAG_RESULTS.map((t) => ({ id: t, label: t })),
    correct: f.a,
    explain: f.explain,
    mistakeNote: "Tempo esgotado",
  };
}

export const lessonOnline: LessonDef = {
  id: "m12-l5",
  title: "Jogando online",
  summary: "Ritmos, relógio, rating e as palavras de quem joga no Lichess e no chess.com.",
  minutes: 5,
  build: () => [
    {
      kind: "explain",
      title: "Os ritmos",
      text: "Uma partida online começa pela escolha do tempo. `5+3` quer dizer 5 minutos para cada um, e 3 segundos a mais a cada lance jogado: é o **incremento**. Pelo tempo, a partida ganha um nome (estas são as faixas do Lichess):",
      steps: [
        "**Bullet**: menos de 3 minutos.",
        "**Blitz**: de 3 a 8 minutos.",
        "**Rápida** (rapid, em inglês): de 8 a 25 minutos. Dá tempo de usar o checklist a cada lance.",
        "**Clássica**: 25 minutos ou mais.",
      ],
      tip: "O Lichess conta o incremento como se a partida tivesse 40 lances: `5+3` vira 5 minutos mais 40 × 3 segundos, cerca de 7 minutos. Ainda é blitz.",
    },
    ...distinctAnswers(PACE_POOL, 2).map(paceRound),
    quiz(
      "online-incremento",
      "Partida `3+2`. Seu relógio marca 10 segundos, e você joga um lance em 1 segundo. Com quanto tempo você fica?",
      "11 segundos",
      ["9 segundos", "12 segundos", "8 segundos"],
      "O incremento",
      "10, menos 1 segundo pensando, mais 2 de incremento: 11. Com incremento, quem joga rápido faz o relógio subir.",
    ),
    {
      kind: "explain",
      title: "O relógio",
      text: "Online, o relógio decide muitas partidas.",
      steps: [
        "**Cair a bandeira**: perder porque o tempo acabou. Ganhar assim é **flagar** o adversário, de flag, bandeira em inglês.",
        "Se o tempo acaba, mas o adversário não tem como dar mate, como um rei sozinho, a partida é empate.",
        "**Premove** (pré-movimento): você marca seu próximo lance antes de o adversário jogar, e ele sai na hora, quase sem gastar tempo.",
      ],
    },
    flagRound(pick(FLAGS)),
    quiz(
      "online-premove",
      "Você marcou o premove `Qxd5`, contando que o adversário vai trocar em `d5`. Ele joga outro lance e deixa `d5` protegido. O que acontece?",
      "Seu lance sai do mesmo jeito, se for legal",
      ["O site cancela o premove porque o lance ficou ruim", "Você pode desfazer o lance", "A partida pausa"],
      "O risco do premove",
      "O site só confere se o lance é legal. Por isso o premove serve para lances bons contra qualquer resposta, como retomar uma peça.",
    ),
    {
      kind: "explain",
      title: "O que se fala na partida",
      text: "Algumas palavras que você vai ler no chat e ouvir nos vídeos.",
      steps: [
        "**Rating**: o número que mede sua força. Ganhar de alguém com rating maior rende mais pontos, e cada ritmo tem o seu.",
        "**Pendurar** uma peça: deixá-la onde o adversário come de graça, como em \"pendurei a dama\".",
        "**GG** (good game, boa partida): o cumprimento no chat no fim da partida. Pedir **revanche** é chamar para jogar de novo.",
        "**Tilt**: depois de uma derrota, jogar com raiva, rápido demais, e perder outras em seguida.",
      ],
    },
    quiz(
      "online-rating",
      "Seu rating é 1200. Contra quem uma vitória rende mais pontos?",
      "Alguém com 1500",
      ["Alguém com 1200", "Alguém com 900"],
      "Rating",
      "Vencer alguém mais forte era menos provável, então rende mais pontos.",
    ),
    ...puzzleRounds("hangingPiece", 1, {
      lookFor: "a peça que o adversário pendurou, numa partida de verdade",
      hint: "Qual peça dele ficou sem proteção?",
      success: "Antes de cada lance, confira se você não está pendurando nada: é a pergunta das peças soltas (lição 6.3).",
      note: "Peça pendurada",
    }),
    quiz(
      "online-tilt",
      "Você perdeu três partidas seguidas de blitz e está com raiva. O que costuma funcionar?",
      "Parar um pouco antes da próxima",
      ["Jogar bullet para recuperar os pontos", "Pedir revanche até ganhar", "Jogar mais rápido para não pensar no erro"],
      "Tilt",
      "Com raiva, você joga rápido e sem o checklist, e perde de novo. Uma pausa quebra a sequência.",
    ),
  ],
};
