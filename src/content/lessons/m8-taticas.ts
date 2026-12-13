import type { BoardSpec, DemoFrame, LessonDef, Screen } from "@/content/types";
import { puzzleBoard, puzzleScreen, puzzlesOf, type Puzzle, type PuzzleTheme } from "@/content/lib/puzzles";
import { load } from "@/lib/chess/game";
import { readMove } from "@shared/notation";
import type { Square } from "@/lib/chess/squares";
import { pickDistinct } from "@/lib/random";

interface TacticSpec {
  id: string;
  title: string;
  summary: string;
  theme: PuzzleTheme;
  concept: string;
  /** The example: the tactic played out on it, one step at a time. */
  board: BoardSpec & { fen: string };
  conceptSteps: string[];
  conceptDemo: DemoFrame[];
  /** A puzzle used as the example, kept out of the rounds. */
  examplePuzzle?: string;
  tipTitle: string;
  tip: string;
  /** How to set the tactic up, in order, shown on the same example. */
  steps: string[];
  methodDemo: DemoFrame[];
  lookFor: string;
  hint: string;
  success: string;
}

/** Before playing a puzzle: tap the piece that starts the blow. */
function strikeTap(spec: TacticSpec, p: Puzzle): Screen {
  const from = p.line[0].slice(0, 2) as Square;
  const move = load(p.fen).move({ from, to: p.line[0].slice(2, 4), promotion: p.line[0][4] });
  return {
    kind: "tap",
    key: `golpe:${spec.theme}:${p.id}`,
    prompt: "Antes de jogar: toque na peça que começa o golpe.",
    board: puzzleBoard(p),
    targets: [from],
    wrong: () => `O golpe não começa por essa peça. ${spec.hint}`,
    success: `O golpe começa com \`${move.san}\` (${readMove(move)}).`,
    reveal: { [from]: "hint" },
    mistakeNote: spec.title,
  };
}

function tacticLesson(spec: TacticSpec): LessonDef {
  return {
    id: spec.id,
    title: spec.title,
    summary: spec.summary,
    minutes: 6,
    build: () => {
      const opts = { lookFor: spec.lookFor, hint: spec.hint, success: spec.success, note: spec.title };
      const pool = puzzlesOf(spec.theme).filter((p) => p.id !== spec.examplePuzzle);
      const [first, ...rest] = pickDistinct(pool, 7);
      const rounds = rest.map((p) => puzzleScreen(spec.theme, p, opts));
      const screens: Screen[] = [
        { kind: "explain", title: spec.title, text: spec.concept, steps: spec.conceptSteps, board: spec.board, demo: spec.conceptDemo },
        strikeTap(spec, first),
        ...rounds.slice(0, 3),
        { kind: "explain", title: spec.tipTitle, text: spec.tip, steps: spec.steps, board: spec.board, demo: spec.methodDemo },
        ...rounds.slice(3),
      ];
      return screens;
    },
  };
}

export const lessonGarfo = tacticLesson({
  id: "m8-l1",
  title: "Garfo",
  summary: "Uma peça ataca duas ao mesmo tempo.",
  theme: "fork",
  concept: "No **garfo**, uma peça ataca duas peças adversárias de uma vez. O adversário só consegue salvar uma. O cavalo é o rei dos garfos.",
  board: { fen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1" },
  conceptSteps: ["O cavalo pula para `c7`: dá xeque e ataca a torre.", "O rei precisa sair do xeque.", "O cavalo captura a torre."],
  conceptDemo: [
    { moves: ["d5c7"], arrows: [{ from: "c7", to: "e8" }, { from: "c7", to: "a8" }] },
    { moves: ["e8e7"] },
    { moves: ["c7a8"] },
  ],
  tipTitle: "Como montar um garfo",
  tip: "Garfo não aparece do nada. Procure assim.",
  steps: [
    "Ache duas peças dele sem defesa, ou o rei e outra peça.",
    "Procure uma casa de onde uma peça sua ataca as duas.",
    "Confira se essa casa é segura para a sua peça. Aqui, ninguém alcança `c7`.",
  ],
  methodDemo: [
    { marks: { a8: "focus", e8: "focus" } },
    { marks: { a8: "focus", e8: "focus", c7: "hint" }, arrows: [{ from: "d5", to: "c7", tone: "hint" }] },
    { moves: ["d5c7"], marks: { c7: "good" }, arrows: [{ from: "c7", to: "e8" }, { from: "c7", to: "a8" }] },
  ],
  lookFor: "um garfo",
  hint: "Procure um lance que ataque duas peças ao mesmo tempo.",
  success: "Uma das peças atacadas vai cair.",
});

export const lessonCravada = tacticLesson({
  id: "m8-l2",
  title: "Cravada",
  summary: "A peça da frente não pode sair sem expor uma mais valiosa.",
  theme: "pin",
  concept: "Na **cravada**, uma peça fica presa porque, se sair, expõe uma peça mais valiosa atrás dela. Se atrás estiver o rei, ela nem pode se mexer.",
  board: { fen: "4k3/8/2n5/8/B2P4/8/8/4K3 w - - 0 1" },
  conceptSteps: [
    "O bispo mira o rei, e o cavalo está no meio do caminho.",
    "Se o cavalo sair, o rei fica em xeque. Então ele não pode se mexer.",
    "Ataque o cavalo de novo, com o peão: ele não tem como fugir.",
  ],
  conceptDemo: [
    { arrows: [{ from: "a4", to: "e8" }], marks: { c6: "focus", e8: "soft" } },
    { arrows: [{ from: "a4", to: "e8" }], marks: { c6: "bad" } },
    { moves: ["d4d5", "e8e7", "d5c6"] },
  ],
  tipTitle: "Como usar a cravada",
  tip: "Peça cravada quase não se mexe. Use isso.",
  steps: [
    "Ache uma peça dele na frente do rei ou da dama, na mesma linha.",
    "Mire essa linha com uma torre, um bispo ou a dama.",
    "Ataque a peça cravada de novo, de preferência com um peão: ela não tem como fugir.",
  ],
  methodDemo: [
    { marks: { c6: "focus", e8: "soft" } },
    { arrows: [{ from: "a4", to: "e8" }], marks: { c6: "focus" } },
    { moves: ["d4d5"], arrows: [{ from: "d5", to: "c6", tone: "good" }], marks: { c6: "bad" } },
  ],
  lookFor: "uma cravada (ou um jeito de aproveitar uma)",
  hint: "Procure uma peça adversária presa na frente do rei ou de uma peça valiosa.",
  success: "A peça cravada não conseguiu escapar.",
});

export const lessonEspeto = tacticLesson({
  id: "m8-l3",
  title: "Espeto",
  summary: "Ataque a peça valiosa da frente e capture a de trás.",
  theme: "skewer",
  concept: "O **espeto** é o contrário da cravada: a peça mais valiosa está na frente. Ela é obrigada a sair, e você captura a peça que estava atrás.",
  board: { fen: "4q3/8/4k3/8/8/8/8/R5K1 w - - 0 1" },
  conceptSteps: ["A torre dá xeque, e a dama está atrás do rei, na mesma coluna.", "O rei é obrigado a sair da coluna.", "A torre captura a dama."],
  conceptDemo: [{ moves: ["a1e1"], arrows: [{ from: "e1", to: "e8" }] }, { moves: ["e6d5"] }, { moves: ["e1e8"] }],
  tipTitle: "Como montar um espeto",
  tip: "O espeto aparece quando as peças dele se alinham.",
  steps: [
    "Ache duas peças dele na mesma linha, com a mais valiosa na frente.",
    "Ataque a da frente com uma torre, um bispo ou a dama.",
    "Quando ela sair, capture a de trás.",
  ],
  methodDemo: [
    { marks: { e6: "focus", e8: "focus" } },
    { moves: ["a1e1"], arrows: [{ from: "e1", to: "e8" }] },
    { moves: ["e6d5", "e1e8"] },
  ],
  lookFor: "um espeto",
  hint: "Procure duas peças alinhadas, com a mais valiosa na frente.",
  success: "A peça de trás ficou sem proteção.",
});

export const lessonDescoberto = tacticLesson({
  id: "m8-l4",
  title: "Ataque descoberto",
  summary: "Uma peça sai da frente e revela o ataque de outra.",
  theme: "discoveredAttack",
  concept: "No **ataque descoberto**, uma peça sai da frente de outra e revela um ataque. Se a peça que saiu também ameaça algo, são duas ameaças de uma vez.",
  board: { fen: "4q1k1/7p/8/8/4B3/8/8/4R1K1 w - - 0 1" },
  conceptSteps: [
    "O bispo está na frente da torre, que mira a dama.",
    "O bispo sai capturando o peão, com xeque. Agora a torre ataca a dama.",
    "As pretas cuidam do xeque, e a torre captura a dama.",
  ],
  conceptDemo: [
    { marks: { e4: "focus", e8: "soft" } },
    { moves: ["e4h7"], arrows: [{ from: "h7", to: "g8" }, { from: "e1", to: "e8" }] },
    { moves: ["g8h7", "e1e8"] },
  ],
  tipTitle: "Como montar",
  tip: "O ataque descoberto já está quase pronto quando uma peça sua tampa outra.",
  steps: [
    "Ache uma peça sua parada entre uma torre, bispo ou dama sua e um alvo dele.",
    "Tire essa peça da frente com uma ameaça dela: um xeque, uma captura ou um ataque.",
    "Ele só consegue responder a uma das duas.",
  ],
  methodDemo: [
    { marks: { e1: "soft", e4: "focus", e8: "soft" } },
    { moves: ["e4h7"], arrows: [{ from: "h7", to: "g8" }, { from: "e1", to: "e8" }] },
    { moves: ["g8h7", "e1e8"] },
  ],
  lookFor: "um ataque descoberto",
  hint: "Uma peça sua está bloqueando o ataque de outra. Tire ela do caminho com uma ameaça.",
  success: "Duas ameaças de uma vez.",
});

export const lessonXequeDuplo = tacticLesson({
  id: "m8-l5",
  title: "Xeque duplo",
  summary: "Duas peças dão xeque juntas: só o rei pode fugir.",
  theme: "doubleCheck",
  concept: "No **xeque duplo**, duas peças dão xeque ao mesmo tempo. Bloquear ou capturar não resolve: o rei é obrigado a andar. Muitas vezes termina em mate.",
  board: { fen: "4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1" },
  conceptSteps: [
    "O cavalo está na frente da torre, que mira o rei.",
    "O cavalo sai dando xeque, e a torre também dá xeque: são dois de uma vez.",
    "Ninguém bloqueia nem captura os dois: o rei é obrigado a andar.",
  ],
  conceptDemo: [
    { marks: { e4: "focus", e8: "soft" } },
    { moves: ["e4f6"], arrows: [{ from: "f6", to: "e8" }, { from: "e1", to: "e8" }] },
    { moves: ["e8d8"] },
  ],
  tipTitle: "Como montar",
  tip: "É um ataque descoberto em que as duas peças atacam o rei.",
  steps: [
    "Ache uma peça sua entre uma torre, bispo ou dama sua e o rei dele.",
    "Tire essa peça dando xeque também.",
    "Com dois xeques, só o rei pode andar. Veja se ele tem para onde ir: aqui sobram três casas.",
  ],
  methodDemo: [
    { marks: { e1: "soft", e4: "focus", e8: "soft" } },
    { moves: ["e4f6"], arrows: [{ from: "f6", to: "e8" }, { from: "e1", to: "e8" }] },
    { area: ["d8", "f8", "f7"] },
  ],
  lookFor: "um xeque duplo",
  hint: "Uma peça sua esconde um xeque. Faça ela sair dando xeque também.",
  success: "O rei não tinha defesa.",
});

export const lessonRemocao = tacticLesson({
  id: "m8-l6",
  title: "Remoção do defensor",
  summary: "Capture quem defende e ganhe o que ficou sem defesa.",
  theme: "capturingDefender",
  concept: "Se uma peça só está protegida por outra, capture a **defensora** primeiro. Sem ela, o alvo fica sem proteção.",
  board: { fen: "6k1/5ppp/5n2/3b2B1/8/8/8/3R2K1 w - - 0 1" },
  conceptSteps: ["A torre ataca o bispo de `d5`, mas o cavalo o defende.", "O bispo branco captura o cavalo, e o peão captura de volta.", "Sem o defensor, a torre captura o bispo."],
  conceptDemo: [
    { arrows: [{ from: "d1", to: "d5" }, { from: "f6", to: "d5", tone: "hint" }], marks: { d5: "focus" } },
    { moves: ["g5f6", "g7f6"] },
    { moves: ["d1d5"] },
  ],
  tipTitle: "Como montar",
  tip: "Quando uma peça dele parece protegida, pergunte por quem.",
  steps: [
    "Ache a peça dele que você quer ganhar.",
    "Veja quem defende. Se for uma peça só, ela é o alvo.",
    "Capture ou espante o defensor. Depois, pegue a peça que ficou sozinha.",
  ],
  methodDemo: [
    { marks: { d5: "focus" } },
    { arrows: [{ from: "f6", to: "d5", tone: "hint" }], marks: { d5: "focus", f6: "focus" } },
    { moves: ["g5f6", "g7f6", "d1d5"] },
  ],
  lookFor: "a peça que defende e o que ela protege",
  hint: "Descubra quem protege a peça que você quer ganhar, e ataque esse defensor.",
  success: "Sem o defensor, o alvo caiu.",
});

// A real game (Lichess puzzle 0JCIA, CC0): 29.Qh7+ Kf8 30.Qxh8#.
export const lessonDesvio = tacticLesson({
  id: "m8-l7",
  title: "Desvio",
  summary: "Force um defensor a sair do lugar que ele protege.",
  theme: "deflection",
  concept: "No **desvio**, você oferece ou ataca algo para obrigar uma peça defensora a sair do lugar. O que ela protegia fica exposto.",
  board: { fen: "r5kn/1p2qpp1/p7/2p3P1/P2p1PP1/3Q4/1PP1r3/2K4R w - - 0 29", lastMove: ["g6", "h8"] },
  examplePuzzle: "0JCIA",
  conceptSteps: [
    "O rei em `g8` defende o cavalo de `h8`.",
    "A dama dá xeque em `h7`, e o rei é obrigado a sair dali.",
    "Fora de `g8`, ele não defende mais o cavalo: a dama o captura, com mate.",
  ],
  conceptDemo: [
    { arrows: [{ from: "g8", to: "h8", tone: "hint" }], marks: { h8: "focus" } },
    { moves: ["d3h7", "g8f8"] },
    { moves: ["h7h8"] },
  ],
  tipTitle: "Como montar",
  tip: "Procure a peça dele que tem trabalho demais.",
  steps: [
    "Ache uma peça dele que defende uma casa ou uma peça importante.",
    "Ofereça algo que ela precise capturar, ou dê um xeque que ela precise resolver.",
    "Quando ela sair do lugar, aproveite o que ficou sem defesa.",
  ],
  methodDemo: [
    { marks: { g8: "focus", h8: "soft" } },
    { moves: ["d3h7", "g8f8"] },
    { moves: ["h7h8"] },
  ],
  lookFor: "um desvio",
  hint: "Uma peça adversária está segurando tudo. Force-a a sair do lugar.",
  success: "O defensor foi desviado e a posição caiu.",
});

export const lessonAtracao = tacticLesson({
  id: "m8-l8",
  title: "Atração",
  summary: "Obrigue uma peça dele a ir para a casa do golpe.",
  theme: "attraction",
  concept:
    "Na **atração**, você oferece uma peça para obrigar uma peça dele, quase sempre o rei, a ir para uma casa ruim. Lá, ela fica exposta a um garfo ou a um mate.",
  board: { fen: "3q1bk1/pp3pp1/2p5/6N1/8/8/PPP2PP1/4R1KR w - - 0 1" },
  conceptSteps: [
    "A torre dá xeque em `h8`. As outras casas do rei estão fechadas: ele é obrigado a capturar.",
    "Com o rei em `h8`, o cavalo captura em `f7` com xeque e ataca a dama.",
    "O rei sai do xeque, e o cavalo captura a dama.",
  ],
  conceptDemo: [
    { moves: ["h1h8", "g8h8"] },
    { moves: ["g5f7"], arrows: [{ from: "f7", to: "h8" }, { from: "f7", to: "d8" }] },
    { moves: ["h8h7", "f7d8"] },
  ],
  tipTitle: "Como montar uma atração",
  tip: "Comece pela pergunta: em que casa a peça dele ficaria mal?",
  steps: [
    "Ache a casa do golpe. Aqui, com o rei em `h8`, o cavalo daria garfo de `f7`.",
    "Ofereça uma peça nessa casa de um jeito que ele tenha que capturar. Com xeque, ele não tem escolha.",
    "Depois da captura, aplique o golpe.",
  ],
  methodDemo: [
    { marks: { h8: "focus", d8: "focus", f7: "hint" } },
    { moves: ["h1h8", "g8h8"] },
    { moves: ["g5f7"], arrows: [{ from: "f7", to: "h8" }, { from: "f7", to: "d8" }] },
  ],
  lookFor: "uma atração",
  hint: "Procure um sacrifício que obrigue uma peça dele a ir para a casa do golpe.",
  success: "A peça dele foi parar na casa do golpe.",
});

export const lessonPecaPresa = tacticLesson({
  id: "m8-l9",
  title: "Peça presa",
  summary: "Uma peça sem casa para fugir pode ser capturada.",
  theme: "trappedPiece",
  concept:
    "Uma **peça presa** não tem casa segura para fugir: atacou, ela cai. As que mais ficam presas são as que entram fundo no seu campo ou param na borda do tabuleiro.",
  board: { fen: "6k1/pp3pp1/2p5/8/8/2P2P2/PP1N1KPb/8 w - - 0 1", lastMove: ["d6", "h2"] },
  conceptSteps: [
    "O bispo preto capturou o peão de `h2`. Ele só tem duas casas, `g1` e `g3`, e o seu rei vigia as duas.",
    "Avance o peão para `g3`. O bispo continua sem saída, e a casa `g2` fica livre para o rei.",
    "As pretas jogam, e o rei vai a `g2` atacar o bispo. Ele não tem para onde ir.",
  ],
  conceptDemo: [
    { marks: { h2: "focus" }, area: ["g1", "g3"] },
    { moves: ["g2g3"], marks: { h2: "bad" } },
    { moves: ["g8h7", "f2g2"], arrows: [{ from: "g2", to: "h2" }] },
  ],
  tipTitle: "Como prender uma peça",
  tip: "Antes de atacar uma peça, conte as casas dela.",
  steps: [
    "Ache uma peça dele com poucas saídas: na borda, ou no meio das suas peças.",
    "Feche as saídas que sobram, de preferência com um peão.",
    "Ataque: ela não tem para onde ir.",
  ],
  methodDemo: [
    { marks: { h2: "focus" }, area: ["g1", "g3"] },
    { moves: ["g2g3"], marks: { h2: "bad" } },
    { moves: ["g8h7", "f2g2"], arrows: [{ from: "g2", to: "h2" }] },
  ],
  lookFor: "uma peça presa",
  hint: "Procure uma peça dele com poucas casas. Feche as saídas ou ataque.",
  success: "A peça ficou sem saída.",
});

// A real game (Lichess puzzle 01e5j, CC0): 24.Qxf8+ Kxf8 25.Rxb5.
export const lessonIntermediario = tacticLesson({
  id: "m8-l10",
  title: "Lance intermediário",
  summary: "Antes de capturar de volta, um lance que ele é obrigado a responder.",
  theme: "intermezzo",
  concept:
    "Quando ele captura uma peça sua, nem sempre o melhor é capturar de volta na hora. O **lance intermediário** vem antes: um xeque ou uma ameaça que ele precisa atender. Depois, você captura.",
  board: { fen: "Q4rk1/5ppp/4p3/1q1p4/8/8/P5PP/1R5K w - - 0 24", lastMove: ["c4", "b5"] },
  examplePuzzle: "01e5j",
  conceptSteps: [
    "As pretas acabaram de capturar em `b5`. A sua torre pode capturar a dama, mas a torre de `f8` ataca a sua.",
    "Se você capturar logo, ele captura a sua dama e fica com dois peões a mais.",
    "Antes, capture a torre com xeque. O rei é obrigado a capturar de volta.",
    "A dama dele continua em `b5`. Agora, sim, capture.",
  ],
  conceptDemo: [
    { arrows: [{ from: "b1", to: "b5", tone: "hint" }, { from: "f8", to: "a8", tone: "focus" }], marks: { a8: "bad" } },
    { moves: ["b1b5", "f8a8"] },
    { fen: "Q4rk1/5ppp/4p3/1q1p4/8/8/P5PP/1R5K w - - 0 24", moves: ["a8f8", "g8f8"] },
    { moves: ["b1b5"] },
  ],
  tipTitle: "Como achar",
  tip: "Capturar de volta pode esperar um lance.",
  steps: [
    "Quando ele capturar, pare antes de capturar de volta.",
    "Procure um lance que ele seja obrigado a responder: um xeque, ou uma captura que ameace algo maior.",
    "Depois da resposta dele, capture de volta. A peça dele continua lá.",
  ],
  methodDemo: [
    { marks: { b5: "focus" }, arrows: [{ from: "f8", to: "a8", tone: "focus" }] },
    { moves: ["a8f8", "g8f8"] },
    { moves: ["b1b5"] },
  ],
  lookFor: "um lance intermediário",
  hint: "Antes de capturar de volta, procure um xeque ou uma ameaça maior.",
  success: "Primeiro o lance que ele tinha que responder, depois a captura.",
});

export const lessonRaioX = tacticLesson({
  id: "m8-l11",
  title: "Ataque em raio X",
  summary: "Uma peça sua enxerga através de uma peça dele.",
  theme: "xRayAttack",
  concept:
    "No **raio X**, uma peça sua mira uma casa através de uma peça dele. Quando essa peça sai da frente, a sua passa a atacar aquela casa.",
  board: { fen: "6k1/2Rr1pp1/3r3p/8/8/8/3R1PPP/6K1 w - - 0 1" },
  conceptSteps: [
    "A torre de `d6` defende a de `d7`. Mas ela está na coluna da sua torre de `d2`.",
    "Capture em `d7`. Se a torre de `d6` capturar de volta, ela sai da frente da sua torre.",
    "Agora a torre de `d2` enxerga `d7` e captura de novo. Você ganhou uma torre.",
  ],
  conceptDemo: [
    { arrows: [{ from: "d6", to: "d7", tone: "hint" }, { from: "d2", to: "d6", tone: "focus" }], marks: { d7: "focus" } },
    { moves: ["c7d7", "d6d7"] },
    { moves: ["d2d7"] },
  ],
  tipTitle: "Como usar",
  tip: "Ao contar quem ataca e quem defende uma casa, olhe também através das peças.",
  steps: [
    "Ache uma peça dele entre uma peça sua e uma casa importante, na mesma linha.",
    "Se ela sair da frente, a sua peça passa a atacar aquela casa.",
    "Capture na casa com outra peça. Se ele capturar de volta com a peça da frente, a de trás captura de novo.",
  ],
  methodDemo: [
    { marks: { d6: "focus", d7: "soft" }, arrows: [{ from: "d2", to: "d6", tone: "hint" }] },
    { moves: ["c7d7", "d6d7"], arrows: [{ from: "d2", to: "d7", tone: "good" }] },
    { moves: ["d2d7"] },
  ],
  lookFor: "um raio X",
  hint: "Uma peça sua mira através de uma peça dele. Faça essa peça sair da frente.",
  success: "A peça de trás entrou no lance.",
});

export const lessonInterferencia = tacticLesson({
  id: "m8-l12",
  title: "Interferência",
  summary: "Corte o caminho entre uma peça dele e quem a defende.",
  theme: "interference",
  concept:
    "Na **interferência**, uma peça fica no caminho entre uma peça dele e quem a defende de longe. Pode ser uma peça sua que entra na linha, ou uma dele que você obriga a entrar.",
  board: { fen: "2r4r/4kpp1/1N2p3/4P3/8/8/5PPP/2RR2K1 w - - 0 1" },
  conceptSteps: [
    "A torre de `h8` defende a de `c8` pela última fileira.",
    "A torre dá xeque em `d7`. O cavalo a protege, e o rei só pode ir para `e8` ou `f8`.",
    "Nas duas casas, o rei fica no caminho da torre de `h8`. A torre de `c8` fica sem defesa: capture, com mate.",
  ],
  conceptDemo: [
    { arrows: [{ from: "h8", to: "c8", tone: "hint" }], marks: { c8: "focus" } },
    { moves: ["d1d7"], area: ["e8", "f8"] },
    { moves: ["e7e8", "c1c8"] },
  ],
  tipTitle: "Como montar",
  tip: "Quanto mais longe está o defensor, mais casas há no caminho para cortar.",
  steps: [
    "Ache uma peça dele defendida por outra que está longe, na mesma linha.",
    "Procure uma casa nesse caminho onde uma peça possa entrar com ameaça, sua ou dele.",
    "Com o caminho fechado, capture a peça que ficou sem defesa.",
  ],
  methodDemo: [
    { marks: { c8: "focus", h8: "soft" }, area: ["d8", "e8", "f8", "g8"] },
    { moves: ["d1d7", "e7f8"] },
    { moves: ["c1c8"] },
  ],
  lookFor: "uma interferência",
  hint: "Procure uma casa entre uma peça dele e quem a defende de longe.",
  success: "O caminho da defesa ficou fechado.",
});

// A real game (Lichess puzzle 04YLh, CC0): 28.Qxd5+ cxd5 29.Rf8#.
export const lessonLiberacao = tacticLesson({
  id: "m8-l13",
  title: "Liberação",
  summary: "Tire do caminho uma peça sua que atrapalha outra.",
  theme: "clearance",
  concept:
    "Às vezes o que atrapalha um golpe é uma peça sua, parada na casa ou na linha de que outra peça precisa. Na **liberação**, você tira essa peça do caminho com um lance que ele é obrigado a responder.",
  board: { fen: "6k1/p6p/2p3pB/3q4/3b4/P4QP1/1r5P/5R1K w - - 0 28", lastMove: ["e6", "d5"] },
  conceptSteps: [
    "A torre quer ir para `f8`: com o bispo vigiando `g7`, seria mate. Mas a sua dama está no caminho.",
    "Tire a dama dali com xeque: ela captura a dama dele em `d5`. O peão captura de volta.",
    "A coluna está livre. A torre vai a `f8`: mate.",
  ],
  conceptDemo: [
    { arrows: [{ from: "f1", to: "f8", tone: "hint" }], marks: { f3: "focus" } },
    { moves: ["f3d5", "c6d5"] },
    { moves: ["f1f8"] },
  ],
  tipTitle: "Como achar",
  tip: "Antes de achar que o golpe não existe, veja se uma peça sua está no caminho.",
  steps: [
    "Ache uma casa ou uma linha que uma peça sua quer usar.",
    "Veja se outra peça sua está no caminho.",
    "Tire essa peça com um lance que ele tem que responder, como um xeque ou uma captura. Depois, use o caminho livre.",
  ],
  methodDemo: [
    { marks: { f8: "hint", f3: "focus" }, area: ["f2", "f3", "f4", "f5", "f6", "f7", "f8"] },
    { moves: ["f3d5", "c6d5"], area: ["f2", "f3", "f4", "f5", "f6", "f7", "f8"] },
    { moves: ["f1f8"] },
  ],
  lookFor: "uma liberação",
  hint: "Uma peça sua está no caminho de outra. Tire ela com um lance que ele tem que responder.",
  success: "Com o caminho livre, o golpe entrou.",
});
