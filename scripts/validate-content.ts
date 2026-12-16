/* Builds every lesson many times and checks each generated screen.
 * Run: pnpm validate */
import { Chess } from "chess.js";
import { CURRICULUM, buildLesson, repeats } from "@/content/curriculum";
import type { BoardSpec, Screen } from "@/content/types";
import { ALL_SQUARES, type Square } from "@/lib/chess/squares";
import { isLegalPosition } from "@/content/lib/positions";
import { load, playDemoMove } from "@/lib/chess/game";
import { validateScreen as validateMoveScreen } from "./validate-moves";

const RUNS = Number(process.env.RUNS ?? 40);
const errors: string[] = [];
const isSquare = (s: string) => (ALL_SQUARES as string[]).includes(s);

function checkRich(where: string, text: string | undefined) {
  if (!text) return;
  const ticks = (text.match(/`/g) ?? []).length;
  if (ticks % 2) errors.push(`${where}: unbalanced backticks in "${text}"`);
  const bold = (text.match(/\*\*/g) ?? []).length;
  if (bold % 2) errors.push(`${where}: unbalanced ** in "${text}"`);
  if (/\u2014|\u2013/.test(text)) errors.push(`${where}: dash character in "${text}"`);
}

function checkFen(where: string, fen: string) {
  const rows = fen.split(" ")[0].split("/");
  if (rows.length !== 8) errors.push(`${where}: FEN must have 8 rows: ${fen}`);
  rows.forEach((row, i) => {
    let n = 0;
    for (const ch of row) n += /\d/.test(ch) ? Number(ch) : /[pnbrqkPNBRQK]/.test(ch) ? 1 : 99;
    if (n !== 8) errors.push(`${where}: FEN row ${i + 1} has ${n} squares: ${fen}`);
  });
}

function checkBoard(where: string, b: BoardSpec | undefined) {
  if (!b) return;
  if (b.fen) checkFen(where, b.fen);
  for (const sq of Object.keys(b.marks ?? {})) if (!isSquare(sq)) errors.push(`${where}: bad mark square ${sq}`);
  for (const sq of Object.keys(b.labels ?? {})) if (!isSquare(sq)) errors.push(`${where}: bad label square ${sq}`);
  for (const a of b.arrows ?? []) if (!isSquare(a.from) || !isSquare(a.to)) errors.push(`${where}: bad arrow ${a.from}-${a.to}`);
  for (const sq of b.area ?? []) if (!isSquare(sq)) errors.push(`${where}: bad area square ${sq}`);
}

/** A demonstration: one frame per step, every move legal from where the step before left the board. */
function checkDemo(where: string, s: import("@/content/types").ExplainScreen) {
  if (!s.demo) return;
  if (!s.steps || s.demo.length !== s.steps.length) errors.push(`${where}: demo needs one frame per step`);
  if (!s.board?.fen) return errors.push(`${where}: demo needs a board position`);
  // A position with both kings has to be a legal one; a teaching diagram may lack them.
  const open = (fen: string): Chess | null => {
    try {
      return (fen.split(" ")[0].match(/k/gi) ?? []).length === 2 ? new Chess(fen) : load(fen);
    } catch {
      errors.push(`${where}: demo starts from an illegal position ${fen}`);
      return null;
    }
  };
  let game = open(s.board.fen);
  if (!game) return;
  s.demo.forEach((frame, i) => {
    checkBoard(`${where} demo ${i + 1}`, { fen: frame.fen, arrows: frame.arrows, marks: frame.marks, area: frame.area, labels: frame.labels });
    if (frame.fen) game = open(frame.fen) ?? game;
    if (!game) return;
    for (const uci of frame.moves ?? []) {
      try {
        playDemoMove(game, uci);
      } catch {
        errors.push(`${where} demo ${i + 1}: illegal move ${uci} in ${game.fen()}`);
        return;
      }
    }
  });
}

function checkScreen(where: string, s: Screen) {
  switch (s.kind) {
    case "explain":
      if (!s.title || !s.text) errors.push(`${where}: explain needs title and text`);
      checkRich(where, s.text);
      checkRich(where, s.tip);
      checkBoard(where, s.board);
      for (const step of s.steps ?? []) checkRich(where, step);
      checkDemo(where, s);
      return;
    case "tap": {
      checkRich(where, s.prompt);
      checkRich(where, s.success);
      checkBoard(where, s.board);
      if (!s.targets.length || !s.targets.every(isSquare)) errors.push(`${where}: bad targets ${s.targets}`);
      const other = ALL_SQUARES.find((q) => !s.targets.includes(q as Square));
      if (other) checkRich(where, s.wrong(other as Square));
      return;
    }
    case "tapAll": {
      checkRich(where, s.prompt);
      checkBoard(where, s.board);
      if (!s.targets.length || !s.targets.every(isSquare)) errors.push(`${where}: bad targets ${s.targets}`);
      const other = ALL_SQUARES.find((q) => !s.targets.includes(q as Square));
      if (other) checkRich(where, s.wrong(other as Square));
      return;
    }
    case "choice": {
      for (const b of [s.board, s.revealBoard]) {
        const pf = b?.fen?.split(" ")[0];
        if (b?.fen && pf!.includes("K") && pf!.includes("k")) {
          if (!isLegalPosition(b.fen)) errors.push(`${where}: illegal position ${b.fen}`);
        }
      }
      checkRich(where, s.prompt);
      checkRich(where, s.explain);
      checkBoard(where, s.board);
      checkBoard(where, s.revealBoard);
      const ids = s.options.map((o) => o.id);
      const labels = s.options.map((o) => o.label);
      if (new Set(ids).size !== ids.length) errors.push(`${where}: duplicate option ids ${ids}`);
      if (new Set(labels).size !== labels.length) errors.push(`${where}: duplicate option labels ${labels}`);
      if (!ids.includes(s.correct)) errors.push(`${where}: correct "${s.correct}" not in options ${ids}`);
      if (ids.length < 2) errors.push(`${where}: needs 2+ options`);
      if (!s.board && !s.hideBoardUntilAnswered && !s.revealBoard) {
        /* text-only question: fine */
      }
      return;
    }
    case "drill":
      if (s.durationSec <= 0 || s.target <= 0) errors.push(`${where}: bad drill config`);
      return;
    default:
      validateMoveScreen(where, s as never, errors);
  }
}

let lessons = 0;
for (const mod of CURRICULUM) {
  for (const meta of mod.lessons) {
    if (!meta.lesson) continue;
    if (process.env.ONLY && !meta.id.startsWith(process.env.ONLY)) continue;
    lessons++;
    const keys = new Set<string>();
    let screens = 0;
    let exercises = 0;
    for (let run = 0; run < RUNS; run++) {
      let built: Screen[];
      try {
        built = buildLesson(meta.lesson);
      } catch (e) {
        errors.push(`${meta.id}: build() threw ${(e as Error).message}`);
        continue;
      }
      if (repeats(built)) errors.push(`${meta.id}: an exercise repeats in a run even after every draw; the lesson needs a bigger pool`);
      if (run === 0) {
        screens = built.length;
        exercises = built.filter((s) => s.kind !== "explain").length;
        if (built[0]?.kind !== "explain") errors.push(`${meta.id}: first screen should explain`);
      }
      built.forEach((s, i) => {
        const where = `${meta.id}#${i}(${s.kind})`;
        try {
          checkScreen(where, s);
        } catch (e) {
          errors.push(`${where}: check threw ${(e as Error).message}`);
        }
        if ("key" in s) keys.add(s.key);
      });
    }
    console.log(`${meta.id.padEnd(7)} ${String(screens).padStart(3)} telas, ${String(exercises).padStart(2)} exercícios, ${keys.size} variações  ${meta.title}`);
  }
}

if (!process.env.ONLY || process.env.ONLY === "treino") {
  const TR = (await import("@/lib/trainer")) as typeof import("@/lib/trainer");
  const data = (await import("@/content/data/trainer.json")).default as { puzzles: import("@/lib/trainer").TrainerPuzzle[] };
  for (const p of data.puzzles) checkScreen(`treino:${p.i}`, TR.puzzleScreen(p));
  console.log(`treino: ${data.puzzles.length} puzzles checados`);
}

if (!process.env.ONLY || process.env.ONLY.startsWith("m5") || process.env.ONLY === "caixa") {
  // The box of the basic mates (src/content/lib/box.ts) on known positions, and
  // its own reading of check, stalemate and a piece left en prise against chess.js.
  const box = await import("@/content/lib/box");
  const { load } = await import("@/lib/chess/game");
  const { lessonDamaRei, lessonDuasTorres, lessonTorreRei } = await import("@/content/lessons/m5-mates");
  const judged = (j: import("@/content/lib/box").BoxJudge, fen: string, san: string) => {
    const g = load(fen);
    const m = g.move(san);
    return j.accept(m, g) ? "aceito" : j.wrong(m);
  };
  const ladder = "8/8/8/3k4/R7/8/1R6/6K1 w - - 0 1";
  const shrinkQ = box.judgeShrink("8/8/8/3k4/8/8/8/Q3K3 w - - 0 1", "a dama", "knight");
  const cases: { name: string; got: string | number; expected: string | number | RegExp }[] = [
    { name: "caixa de uma torre na sétima", got: box.boxSize("4k3/R7/8/8/8/8/8/4K3 w - - 0 1"), expected: 7 },
    { name: "dama a um salto de cavalo", got: box.boxSize("8/8/3k4/8/2Q5/8/8/4K3 w - - 0 1"), expected: 16 },
    { name: "afogamento", got: judged(box.judgeShrink("7k/8/6K1/8/8/8/8/5Q2 w - - 0 1", "a dama", "knight"), "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1", "Qf7"), expected: /afogamento/ },
    { name: "peça solta", got: judged(box.judgeShrink("8/8/8/3k4/8/8/8/2R1K3 w - - 0 1", "a torre", "smallest"), "8/8/8/3k4/8/8/8/2R1K3 w - - 0 1", "Rc4"), expected: /captura a peça em `c4`/ },
    { name: "salto de cavalo que encolhe", got: judged(shrinkQ, "8/8/8/3k4/8/8/8/Q3K3 w - - 0 1", "Qc3"), expected: "aceito" },
    { name: "o rei não entra antes da hora", got: judged(shrinkQ, "8/8/8/3k4/8/8/8/Q3K3 w - - 0 1", "Kd2"), expected: /Agora quem joga é a dama/ },
    { name: "degrau da escada", got: judged(box.judgeShrink(ladder, "uma torre", "check"), ladder, "Rb5+"), expected: "aceito" },
    { name: "lance sem xeque na escada", got: judged(box.judgeShrink(ladder, "uma torre", "check"), ladder, "Rb3"), expected: /não recua/ },
    { name: "trazer o rei", got: judged(box.judgeApproach("4k3/R7/8/8/8/8/8/4K3 w - - 0 1", "a torre"), "4k3/R7/8/8/8/8/8/4K3 w - - 0 1", "Ke2"), expected: "aceito" },
    { name: "a torre espera", got: judged(box.judgeApproach("4k3/R7/8/8/8/8/8/4K3 w - - 0 1", "a torre"), "4k3/R7/8/8/8/8/8/4K3 w - - 0 1", "Ra6"), expected: /quem anda é o seu rei/ },
  ];
  for (const c of cases) {
    const ok = c.expected instanceof RegExp ? typeof c.got === "string" && c.expected.test(c.got) : c.got === c.expected;
    if (!ok) errors.push(`caixa (${c.name}): esperava ${String(c.expected)}, veio ${JSON.stringify(c.got)}`);
  }
  let positions = 0;
  for (let run = 0; run < Math.max(5, RUNS / 10); run++) {
    for (const lesson of [lessonDamaRei, lessonDuasTorres, lessonTorreRei]) {
      for (const s of lesson.build()) {
        if (s.kind !== "move") continue;
        for (const m of load(s.board.fen).moves({ verbose: true })) {
          const after = load(s.board.fen);
          after.move(m);
          const l = box.loneKingToMove(after.fen());
          const takes = after.moves({ verbose: true }).some((r) => r.captured);
          positions++;
          if (l.check !== after.inCheck() || l.stalemate !== after.isStalemate() || Boolean(l.hanging) !== takes)
            errors.push(`caixa: leitura diferente do chess.js depois de ${m.san} em ${s.board.fen}`);
        }
      }
    }
  }
  console.log(`caixa: ${cases.length} casos e ${positions} posições checadas`);
}

if (!process.env.ONLY || process.env.ONLY === "analise") {
  // The sentences under a judged move, from hand-written analyses, so the rule
  // is checked without depending on the engine's timing.
  const { explainMove } = await import("@/lib/chess/explain");
  const { MAX_CP } = await import("@shared/analysis");
  type Eval = import("@shared/types").PositionEval;
  const cp = (v: number, pv: string[]): Eval => ({ cp: v, best: pv[0] ?? null, pv });
  const game = (moves: string[], analysis: Eval[]) =>
    ({ id: "x", level: 800, player: "w", assisted: false, moves, study: null, outcome: "loss", reason: "resigned", ratingDelta: null, ratingAfter: null, xp: 0, startedAt: "", finishedAt: "", analysis }) as import("@shared/types").Game;
  const opening = [cp(20, ["e2e4"]), cp(30, ["e7e5"]), cp(30, ["g1f3"]), cp(40, ["d7d6"]), cp(40, ["d2d4", "e5d4", "f3d4"])];
  const cases: { name: string; game: import("@shared/types").Game; ply: number; expected: string | null }[] = [
    {
      name: "mate de dois lances",
      game: game(["f2f3", "e7e5", "g2g4", "d8h4"], [cp(20, ["e2e4"]), cp(-50, ["e7e5"]), cp(-60, ["e2e4"]), { mate: -1, best: "d8h4", pv: ["d8h4"] }, { cp: -MAX_CP, best: null }]),
      ply: 3,
      expected: "Com g4, você deixa o computador dar xeque-mate no lance seguinte, com Qh4# (dama para h4, xeque-mate).",
    },
    {
      // Légal's trap: the computer's 5...Bxd1 lets White mate in two.
      name: "o computador deixa mate",
      game: game(
        ["e2e4", "e7e5", "g1f3", "d7d6", "f1c4", "c8g4", "b1c3", "g7g6", "f3e5", "g4d1"],
        [...opening.slice(0, 4), cp(40, ["f1c4"]), cp(40, ["g8f6"]), cp(60, ["h2h3"]), cp(50, ["g8f6"]), cp(150, ["f3e5"]), cp(300, ["d6e5", "d1g4"]), { mate: 2, best: "c4f7", pv: ["c4f7", "e8e7", "c3d5"] }],
      ),
      ply: 10,
      expected: "Com Bxd1, o computador deixa você dar xeque-mate em 2 lances, começando por Bxf7+ (bispo captura em f7, xeque).",
    },
    {
      name: "dar mate não é erro",
      game: game(["f2f3", "e7e5", "g2g4", "d8h4"], [cp(20, ["e2e4"]), cp(-50, ["e7e5"]), cp(-60, ["e2e4"]), { mate: -1, best: "d8h4", pv: ["d8h4"] }, { cp: -MAX_CP, best: null }]),
      ply: 4,
      expected: null,
    },
    {
      name: "cavalo pendurado",
      game: game(["e2e4", "e7e5", "g1f3", "d7d6", "f3g5"], [...opening, cp(-300, ["d8g5", "d2d4", "g5g6"])]),
      ply: 5,
      expected: "Com Ng5, você perde um cavalo.",
    },
    {
      // The engine's own line: a queen trade cut off by the end of the line
      // (Qxd8, the recapture past it) must not read as material won.
      name: "troca cortada no fim da linha",
      game: game(
        ["e2e4", "e7e5", "g1f3", "d7d6", "f3g5"],
        [...opening.slice(0, 4), cp(61, ["d2d4", "e5d4", "f3d4", "g8f6", "b1c3", "g7g6", "c1e3", "f6g4"]), cp(-545, ["d8g5", "d2d4", "g5d8", "b1c3", "g8f6", "d4e5", "d6e5", "d1d8"])],
      ),
      ply: 5,
      expected: "Com Ng5, você perde um cavalo.",
    },
    {
      // The best line loses something too: the sentence counts only what is worse.
      name: "perde mais do que o melhor lance",
      game: game(
        ["e2e4", "e7e5", "g1f3", "d7d6", "f3g5"],
        [...opening.slice(0, 4), cp(40, ["f3e5", "d6e5", "f1c4"]), cp(-300, ["d8g5", "d2d4", "g5g2", "h1g1", "g2h3"])],
      ),
      ply: 5,
      expected: "Com Ng5, você perde um peão a mais do que com Nxe5 e deixa de ganhar um peão.",
    },
    {
      name: "peça de graça ignorada",
      game: game(["e2e4", "e7e5", "g1f3", "d7d6", "f3g5", "h7h6"], [...opening, cp(-300, ["d8g5", "d2d4", "g5g6"]), cp(-150, ["g5f3", "g8f6"])]),
      ply: 6,
      expected: "Com h6, o computador deixa de ganhar um cavalo.",
    },
    {
      // Two searches that disagree must not mark the engine's own move.
      name: "o lance do motor não é erro",
      game: game(["e2e4", "e7e5", "g1f3"], [cp(20, ["e2e4"]), cp(30, ["e7e5"]), cp(30, ["g1f3", "b8c6"]), cp(-400, ["b8c6"])]),
      ply: 3,
      expected: null,
    },
    {
      name: "imprecisão sem material",
      game: game(["e2e4", "e7e5", "a2a3"], [cp(20, ["e2e4"]), cp(30, ["e7e5"]), cp(30, ["g1f3", "b8c6"]), cp(-40, ["g8f6", "b1c3"])]),
      ply: 3,
      expected: null,
    },
  ];
  // The assisted game's reason for the best move, from its line and its score.
  const { explainBest } = await import("@/lib/chess/explain");
  const { replay } = await import("@shared/games");
  const afterNg5 = replay(["e2e4", "e7e5", "g1f3", "d7d6", "f3g5"])!.fen();
  const bestCases: { name: string; got: string | null; expected: string | null }[] = [
    { name: "peça de graça", got: explainBest(afterNg5, ["d8g5", "d2d4", "g5g6"], { cp: 300 }, "b"), expected: "Ganha um cavalo." },
    { name: "mate em 1", got: explainBest(afterNg5, ["d8g5"], { mate: 1 }, "b"), expected: "Dá xeque-mate." },
    { name: "mate em 3", got: explainBest(afterNg5, ["d8g5"], { mate: 3 }, "b"), expected: "Leva a xeque-mate em 3 lances." },
    { name: "lance quieto", got: explainBest(afterNg5, ["h7h6", "g5f3"], { cp: 20 }, "b"), expected: null },
  ];
  for (const c of bestCases) {
    if (c.got !== c.expected) errors.push(`melhor lance (${c.name}): esperava ${JSON.stringify(c.expected)}, veio ${JSON.stringify(c.got)}`);
  }
  console.log(`melhor lance: ${bestCases.length} casos checados`);

  // Mário's game, 25. Kf2??: the engine's own evaluations and lines. Kf1 also
  // loses both rooks but wins the bishop back; Kf2 lets Black force a draw.
  {
    const { Chess } = await import("chess.js");
    const san = "d4 Nf6 Nc3 e6 e4 Bb4 a3 Ba5 e5 d5 Bb5+ Nbd7 Bg5 h6 Bh4 Kf8 exf6 Bxc3+ bxc3 Nxf6 Nf3 g5 Bg3 c6 Bd3 Qa5 Qd2 c5 Be5 c4 Bxf6 e5 Bxh8 e4 Ne5 e3 fxe3 cxd3 Qxd3 Bh3 Qh7 Ke7 Ng6+ Kd8 Qg8+ Kc7 Qxa8 Qxc3+ Kf2".split(" ");
    const chess = new Chess();
    const moves = san.map((m) => {
      const mv = chess.move(m);
      return mv.from + mv.to + (mv.promotion ?? "");
    });
    const analysis: Eval[] = moves.map(() => cp(0, []));
    analysis.push(cp(0, ["c3c2", "f2e1", "c2c3", "e1e2", "c3b2", "e2d3", "h3f5", "e3e4"]));
    analysis[48] = cp(553, ["e1f1", "c3a1", "f1e2", "a1h1", "h8e5", "c7b6", "g2h3", "f7g6"]);
    const got = explainMove(game(moves, analysis), 49);
    const expected = "Você estava ganhando, e com Kf2 o jogo fica equilibrado.";
    if (got !== expected) errors.push(`análise (Kf2 da partida): esperava ${JSON.stringify(expected)}, veio ${JSON.stringify(got)}`);
  }

  const { judgements } = await import("@shared/analysis");
  const unstable = cases.find((c) => c.name === "o lance do motor não é erro")!.game;
  if (judgements(unstable.analysis!, unstable.moves)[2] !== null) errors.push("análise: o lance do motor foi marcado");
  for (const c of cases) {
    const got = explainMove(c.game, c.ply);
    if (got !== c.expected) errors.push(`análise (${c.name}): esperava ${JSON.stringify(c.expected)}, veio ${JSON.stringify(got)}`);
  }
  console.log(`análise: ${cases.length} casos checados`);

  // The only move (!): the engine's best, with every other move a mistake or
  // worse, and never a move that is expected rather than found.
  {
    const { isPositionEval } = await import("@shared/analysis");
    const { explainOnly } = await import("@/lib/chess/explain");
    type Alt = { cp: number; best: string } | { mate: number; best: string } | null;
    const withAlt = (e: Eval, alt: Alt): Eval => ({ ...e, alt });
    const start = [cp(20, ["e2e4"]), cp(30, ["e7e5"])];
    const onlyCases: { name: string; game: import("@shared/types").Game; ply: number; mark: string | null; sentence?: string | null }[] = [
      {
        name: "lance único",
        game: game(["e2e4", "e7e5", "g1f3"], [...start, withAlt(cp(30, ["g1f3"]), { cp: -200, best: "d1h5" }), cp(30, ["b8c6"])]),
        ply: 3,
        mark: "only",
        sentence: "Até a melhor alternativa, Qh5 (dama para h5), seria um erro grave.",
      },
      {
        name: "lance único, o outro seria um erro",
        game: game(["e2e4", "e7e5", "g1f3"], [...start, withAlt(cp(30, ["g1f3"]), { cp: -100, best: "d1h5" }), cp(30, ["b8c6"])]),
        ply: 3,
        mark: "only",
        sentence: "Até a melhor alternativa, Qh5 (dama para h5), seria um erro.",
      },
      {
        name: "alternativa só um pouco pior",
        game: game(["e2e4", "e7e5", "g1f3"], [...start, withAlt(cp(30, ["g1f3"]), { cp: -20, best: "d1h5" }), cp(30, ["b8c6"])]),
        ply: 3,
        mark: null,
      },
      {
        name: "lance forçado",
        game: game(["e2e4", "e7e5", "g1f3"], [...start, withAlt(cp(30, ["g1f3"]), null), cp(30, ["b8c6"])]),
        ply: 3,
        mark: null,
      },
      {
        name: "recaptura",
        game: game(["e2e4", "d7d5", "e4d5", "d8d5"], [cp(20, ["e2e4"]), cp(30, ["d7d5"]), cp(40, ["e4d5"]), withAlt(cp(40, ["d8d5"]), { cp: 300, best: "g8f6" }), cp(40, ["b1c3"])]),
        ply: 4,
        mark: null,
      },
      {
        // 3.Ng5?? leaves the knight: taking it is what anybody plays.
        name: "captura depois de erro",
        game: game(
          ["e2e4", "e7e5", "g1f3", "d7d6", "f3g5", "d8g5"],
          [...start, cp(30, ["g1f3"]), cp(40, ["d7d6"]), cp(40, ["d2d4"]), withAlt(cp(-300, ["d8g5"]), { cp: 40, best: "h7h6" }), cp(-300, ["d2d4"])],
        ),
        ply: 6,
        mark: null,
      },
      {
        name: "continua perdido",
        game: game(["e2e4", "e7e5", "g1f3"], [...start, withAlt(cp(-400, ["g1f3"]), { cp: -900, best: "d1h5" }), cp(-400, ["b8c6"])]),
        ply: 3,
        mark: null,
      },
      {
        name: "já estava ganho",
        game: game(["e2e4", "e7e5", "g1f3"], [...start, withAlt(cp(900, ["g1f3"]), { cp: 600, best: "d1h5" }), cp(900, ["b8c6"])]),
        ply: 3,
        mark: null,
      },
      {
        name: "mate em um",
        game: game(
          ["f2f3", "e7e5", "g2g4", "d8h4"],
          [cp(20, ["e2e4"]), cp(-50, ["e7e5"]), cp(-60, ["e2e4"]), withAlt({ mate: -1, best: "d8h4", pv: ["d8h4"] }, { cp: -100, best: "b8c6" }), { cp: -MAX_CP, best: null }],
        ),
        ply: 4,
        mark: null,
      },
    ];
    for (const c of onlyCases) {
      const got = judgements(c.game.analysis!, c.game.moves)[c.ply - 1];
      if (got !== c.mark) errors.push(`lance único (${c.name}): esperava ${JSON.stringify(c.mark)}, veio ${JSON.stringify(got)}`);
      if (c.sentence !== undefined && explainOnly(c.game, c.ply) !== c.sentence) {
        errors.push(`lance único (${c.name}): esperava ${JSON.stringify(c.sentence)}, veio ${JSON.stringify(explainOnly(c.game, c.ply))}`);
      }
    }
    const shapes: [unknown, boolean][] = [
      [{ cp: 0, best: "e2e4", alt: { cp: -30, best: "d2d4" } }, true],
      [{ cp: 0, best: "e2e4", alt: null }, true],
      [{ mate: 2, best: "e2e4", pv: ["e2e4"], alt: { mate: 5, best: "d2d4" } }, true],
      [{ cp: 0, best: "e2e4", alt: { cp: -30, best: "d2d4", pv: [] } }, false],
      [{ cp: 0, best: "e2e4", alt: { cp: -30 } }, false],
    ];
    for (const [shape, ok] of shapes) {
      if (isPositionEval(shape) !== ok) errors.push(`lance único: ${JSON.stringify(shape)} deveria ser ${ok ? "aceito" : "recusado"}`);
    }
    console.log(`lance único: ${onlyCases.length} casos checados`);

    // The brilliant move (!!): an only move whose line gives up material.
    // Légal's trap: after 4...g6? White leaves the queen with 5.Nxe5, and
    // 5...Bxd1 6.Bxf7+ Ke7 7.Nd5# is mate.
    const { sacrificeIn } = await import("@shared/analysis");
    const { explainBrilliant } = await import("@/lib/chess/explain");
    const legal = ["e2e4", "e7e5", "g1f3", "d7d6", "f1c4", "c8g4", "b1c3", "g7g6", "f3e5"];
    const legalLine = ["f3e5", "g4d1", "c4f7", "e8e7", "c3d5"];
    const beforeTrap = [...opening.slice(0, 4), cp(40, ["f1c4"]), cp(40, ["g8f6"]), cp(60, ["h2h3"]), cp(50, ["g8f6"])];
    const brilliantCases: { name: string; game: import("@shared/types").Game; ply: number; mark: string | null; sentence?: string | null }[] = [
      {
        name: "sacrifício de dama com mate",
        game: game(legal, [...beforeTrap, withAlt({ mate: 3, best: "f3e5", pv: legalLine }, { cp: 60, best: "h2h3" }), { mate: 2, best: "g4d1", pv: legalLine.slice(1) }]),
        ply: 9,
        mark: "brilliant",
        sentence: "Com Nxe5, você entrega a dama e dá xeque-mate em 2 lances.",
      },
      {
        // The same line, with another move about as good: not alone, so nothing.
        name: "sacrifício que não é o único lance",
        game: game(legal, [...beforeTrap, withAlt({ mate: 3, best: "f3e5", pv: legalLine }, { cp: 900, best: "h2h3" }), { mate: 2, best: "g4d1", pv: legalLine.slice(1) }]),
        ply: 9,
        mark: null,
      },
      {
        // The engine's own line declines the queen: 5...dxe5 6.Qxg4. A pawn
        // won, nothing given up: an only move, not a brilliant one.
        name: "a linha não entrega nada",
        game: game(legal, [...beforeTrap, withAlt(cp(150, ["f3e5", "d6e5", "d1g4", "g8f6"]), { cp: -40, best: "h2h3" }), cp(150, ["d6e5", "d1g4", "g8f6"])]),
        ply: 9,
        mark: "only",
      },
    ];
    for (const c of brilliantCases) {
      const got = judgements(c.game.analysis!, c.game.moves)[c.ply - 1];
      if (got !== c.mark) errors.push(`brilhante (${c.name}): esperava ${JSON.stringify(c.mark)}, veio ${JSON.stringify(got)}`);
      if (c.sentence !== undefined && explainBrilliant(c.game, c.ply) !== c.sentence) {
        errors.push(`brilhante (${c.name}): esperava ${JSON.stringify(c.sentence)}, veio ${JSON.stringify(explainBrilliant(c.game, c.ply))}`);
      }
    }
    // A trade under way is no sacrifice: material counts after quiet moves only.
    const scotch = replay(["e2e4", "e7e5", "g1f3", "b8c6", "d2d4", "e5d4"])!.fen();
    const lines: { name: string; got: unknown; expected: unknown }[] = [
      { name: "troca até o fim", got: sacrificeIn(scotch, ["f3d4", "c6d4", "d1d4", "g8f6"], "w"), expected: null },
      { name: "troca cortada no fim da linha", got: sacrificeIn(scotch, ["f3d4", "c6d4"], "w"), expected: null },
      { name: "dama entregue", got: sacrificeIn(replay(legal.slice(0, 8))!.fen(), legalLine, "w"), expected: { lost: ["q"], won: ["p", "p"] } },
    ];
    for (const l of lines) {
      if (JSON.stringify(l.got) !== JSON.stringify(l.expected)) errors.push(`sacrifício (${l.name}): esperava ${JSON.stringify(l.expected)}, veio ${JSON.stringify(l.got)}`);
    }
    console.log(`brilhante: ${brilliantCases.length + lines.length} casos checados`);
  }
}

if (!process.env.ONLY || process.env.ONLY === "famosas") {
  // Every famous game replays move by move with the exact SAN it is written in,
  // every ply has its comment, and every line is legal from where it starts.
  const { FAMOUS_GAMES, FAMOUS_TOPICS } = await import("@/content/famous");
  for (const topic of FAMOUS_TOPICS) {
    if (!FAMOUS_GAMES.some((g) => g.topic === topic.id)) errors.push(`famosas: topic ${topic.id} has no game`);
    // A topic and a game share /famosas/<id>, so their ids must not meet.
    if (!/^[a-z0-9-]+$/.test(topic.id) || FAMOUS_GAMES.some((g) => g.id === topic.id)) errors.push(`famosas: topic ${topic.id} does not fit /famosas/<id> on its own`);
  }
  const ids = new Set<string>();
  let lines = 0;
  for (const game of FAMOUS_GAMES) {
    const where = `famosas:${game.id}`;
    if (ids.has(game.id)) errors.push(`${where}: repeated id`);
    ids.add(game.id);
    if (!/^[a-z0-9-]+$/.test(game.id)) errors.push(`${where}: id does not fit the /famosas/<id> route`);
    if (!FAMOUS_TOPICS.some((t) => t.id === game.topic)) errors.push(`${where}: topic ${game.topic} is not in FAMOUS_TOPICS`);
    for (const text of [game.title, game.white, game.black, game.place, game.intro, game.ending, game.source.label]) checkRich(where, text);
    if (!/^https:\/\//.test(game.source.href)) errors.push(`${where}: source must be an https link`);
    if (game.start) checkFen(`${where} start`, game.start);
    const chess = new Chess(game.start);
    const fens = [chess.fen()];
    game.moves.forEach((move, i) => {
      const at = `${where} lance ${i + 1} (${move.san})`;
      if (!move.text.trim()) errors.push(`${at}: no comment`);
      checkRich(at, move.text);
      checkBoard(at, { arrows: move.arrows, marks: move.marks, area: move.area });
      let played: { san: string } | null = null;
      try {
        played = chess.move(move.san);
      } catch {
        played = null;
      }
      if (!played) errors.push(`${at}: illegal move`);
      else if (played.san !== move.san) errors.push(`${at}: chess.js writes it ${played.san}`);
      fens.push(chess.fen());
    });
    game.moves.forEach((move, i) => {
      for (const line of move.lines ?? []) {
        lines += 1;
        const at = `${where} lance ${i + 1} linha "${line.title}"`;
        checkRich(at, line.title);
        if (!line.moves.length) errors.push(`${at}: empty line`);
        const board = new Chess(fens[line.from === "before" ? i : i + 1]);
        for (const san of line.moves) {
          let played: { san: string } | null = null;
          try {
            played = board.move(san);
          } catch {
            played = null;
          }
          if (!played) {
            errors.push(`${at}: illegal move ${san}`);
            break;
          }
          if (played.san !== san) errors.push(`${at}: chess.js writes ${san} as ${played.san}`);
        }
      }
    });
    if (chess.isCheckmate()) {
      const winner = chess.turn() === "w" ? "0-1" : "1-0";
      if (game.result !== winner) errors.push(`${where}: ends in mate for ${winner}, result says ${game.result}`);
      if (game.ending) errors.push(`${where}: a mate needs no ending sentence`);
    } else if (!game.ending) errors.push(`${where}: the game does not end in mate, so it needs an ending sentence`);
  }
  console.log(`famosas: ${FAMOUS_GAMES.length} partidas e ${lines} linhas checadas`);
}

if (!process.env.ONLY || process.env.ONLY === "montar") {
  // A game set up on the board ("Montar partida"): the FEN it starts from and
  // why a position cannot start one.
  const { aside, kingsOnly, placementOf, setupFen, setupProblem } = await import("@/lib/chess/setup");
  const { replay } = await import("@shared/games");
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const cases: { name: string; board: string; turn: "w" | "b"; fen?: string; problem: string | null }[] = [
    { name: "posição inicial", board: START, turn: "w", fen: START, problem: null },
    { name: "posição inicial, pretas começam", board: START, turn: "b", fen: START.replace(" w ", " b "), problem: null },
    { name: "roque só onde rei e torre estão em casa", board: "r3k3/8/8/8/8/8/8/R3K1R1 w - - 0 1", turn: "w", fen: "r3k3/8/8/8/8/8/8/R3K1R1 w Qq - 0 1", problem: null },
    { name: "só os reis", board: "4k3/8/8/8/8/8/8/4K3 w - - 0 1", turn: "w", problem: "Não sobram peças para dar xeque-mate." },
    { name: "sem rei branco", board: "4k3/8/8/8/8/8/8/R7 w - - 0 1", turn: "w", problem: "Falta o rei branco." },
    { name: "sem rei preto", board: "r7/8/8/8/8/8/8/4K3 w - - 0 1", turn: "w", problem: "Falta o rei preto." },
    { name: "sem reis", board: "8/8/8/8/8/8/8/8 w - - 0 1", turn: "w", problem: "Faltam os dois reis." },
    { name: "peão na última fileira", board: "P3k3/8/8/8/8/8/8/4K3 w - - 0 1", turn: "w", problem: "Peão não pode ficar na primeira nem na última fileira." },
    { name: "rei e torre contra rei", board: "4k3/8/8/8/8/8/8/R3K3 w - - 0 1", turn: "w", fen: "4k3/8/8/8/8/8/8/R3K3 w Q - 0 1", problem: null },
    { name: "rei preto em xeque, brancas começam", board: "4k3/8/8/8/8/8/8/4R1K1 w - - 0 1", turn: "w", problem: "O rei preto está em xeque, então as pretas é que começam." },
    { name: "rei preto em xeque, pretas começam", board: "4k3/8/8/8/8/8/8/4R1K1 w - - 0 1", turn: "b", problem: null },
    { name: "reis lado a lado", board: "8/8/8/8/8/4k3/4K3/7R w - - 0 1", turn: "w", problem: "Os dois reis estão em xeque." },
    { name: "mate de saída", board: "8/8/8/8/8/6k1/6q1/6K1 w - - 0 1", turn: "w", problem: "As brancas já começam em xeque-mate." },
    { name: "afogamento de saída", board: "8/8/8/8/8/1q6/2k5/K7 w - - 0 1", turn: "w", problem: "As brancas começam sem lance: é afogamento." },
  ];
  for (const c of cases) {
    const placement = placementOf(c.board);
    const fen = setupFen(placement, c.turn);
    const problem = setupProblem(placement, c.turn);
    if (c.fen && fen !== c.fen) errors.push(`montar (${c.name}): esperava a FEN ${c.fen}, veio ${fen}`);
    if (problem !== c.problem) errors.push(`montar (${c.name}): esperava ${JSON.stringify(c.problem)}, veio ${JSON.stringify(problem)}`);
    if (problem === null && !isLegalPosition(fen)) errors.push(`montar (${c.name}): ${fen} aceita, mas não é legal`);
  }
  const start = placementOf(START);
  if (aside(start).length) errors.push("montar: a posição inicial não deixa peça de fora");
  const kings = kingsOnly(start);
  if (JSON.stringify(kings) !== JSON.stringify({ e8: "bK", e1: "wK" })) errors.push(`montar: só os reis deu ${JSON.stringify(kings)}`);
  const swapped = kingsOnly({ e8: "wK" });
  if (swapped.e8 !== "wK" || Object.values(swapped).filter((p) => p === "bK").length !== 1) errors.push(`montar: só os reis, com o rei branco em e8, deu ${JSON.stringify(swapped)}`);
  const off = aside(kings);
  if (off.reduce((n, p) => n + p.count, 0) !== 30 || off.length !== 10) errors.push(`montar: ${JSON.stringify(off)} fora do tabuleiro com só os reis`);
  // The moves of a game set up with Black to move replay from its FEN.
  const blackFirst = setupFen(placementOf("4k3/8/8/8/8/8/8/R3K3 w - - 0 1"), "b");
  if (replay(["e8d7", "a1a7"], blackFirst)?.fen() !== "8/R2k4/8/8/8/8/8/4K3 b - - 2 2") errors.push(`montar: os lances não seguem a posição montada (${replay(["e8d7", "a1a7"], blackFirst)?.fen()})`);
  // Numbered, judged and exported from that FEN: the first move is Black's.
  const { moveNumber } = await import("@shared/games");
  const numbers = [1, 2, 3].map((ply) => moveNumber(ply, blackFirst)).join(" ");
  if (numbers !== "1... 2. 2...") errors.push(`montar: numeração ${numbers} com as pretas começando`);
  if (moveNumber(1, "4k3/8/8/8/8/8/8/R3K3 w - - 0 12") !== "12.") errors.push("montar: a numeração não segue a FEN");
  const { judgements } = await import("@shared/analysis");
  const { gamePgn } = await import("@/lib/chess/pgn");
  const analysed = [
    { cp: 0, best: "e8f8", pv: ["e8f8"] },
    { cp: 500, best: "a1a7", pv: ["a1a7"] },
    { cp: 500, best: "d7c6", pv: ["d7c6"] },
  ];
  const marked = judgements(analysed, ["e8d7", "a1a7"], blackFirst);
  if (marked[0] !== "blunder" || marked[1] !== null) errors.push(`montar: julgamentos ${JSON.stringify(marked)} com as pretas começando`);
  const pgn = gamePgn({
    id: "local-x",
    level: 800,
    player: "b",
    assisted: false,
    moves: ["e8d7", "a1a7"],
    study: null,
    outcome: "loss",
    reason: "resigned",
    ratingDelta: null,
    ratingAfter: null,
    xp: 0,
    startedAt: "2026-12-16T12:00:00Z",
    finishedAt: "2026-12-16T12:01:00Z",
    analysis: analysed,
    undos: 0,
    setup: blackFirst,
  });
  if (!pgn.includes(`[SetUp "1"]\n[FEN "${blackFirst}"]`) || !/\n1\.\.\. Kd7 \$4 \{ Erro grave\. Melhor era Kf8\.[^}]*\} 2\. Ra7\+? 1-0/.test(pgn)) errors.push(`montar: PGN da posição montada:\n${pgn}`);
  console.log(`montar: ${cases.length} posições checadas`);
}

if (!process.env.ONLY || process.env.ONLY === "amistoso") {
  // The result card's reason, on games played to their end in ffish itself, so
  // the FEN it reads (the three-check field included) is the one ffish writes.
  const { default: Module } = await import("ffish-es6");
  const { readFileSync } = await import("node:fs");
  const { createRequire } = await import("node:module");
  // Node cannot fetch the wasm file, so it goes in as bytes: `wasmBinary` is a
  // standard Emscripten option that ffish's typings leave out.
  const wasmBinary = readFileSync(createRequire(import.meta.url).resolve("ffish-es6/ffish.wasm"));
  const ff = await Module({ wasmBinary } as object);
  const { describeOutcome } = await import("@/lib/friendly/outcome");
  const { findVariant } = await import("@/lib/friendly/variants");
  const cases: { name: string; variant: string; fen?: string; moves: string; expected: string }[] = [
    { name: "mate com peão no centro", variant: "kingofthehill", fen: "6k1/5ppp/8/8/4P3/8/8/R3K3 w - - 0 1", moves: "a1a8", expected: "white: Xeque-mate." },
    { name: "rei branco no centro", variant: "kingofthehill", fen: "4k3/8/8/8/8/4K3/8/8 w - - 0 1", moves: "e3e4", expected: "white: O rei alcançou o centro." },
    { name: "rei preto no centro", variant: "kingofthehill", fen: "8/8/4k3/8/8/8/8/4K3 b - - 0 1", moves: "e6e5", expected: "black: O rei alcançou o centro." },
    { name: "mate antes do terceiro xeque", variant: "3check", moves: "f2f3 e7e5 g2g4 d8h4", expected: "black: Xeque-mate." },
    { name: "terceiro xeque", variant: "3check", fen: "4k3/8/8/8/8/8/8/R3K3 w - - 1+3 0 1", moves: "a1a8", expected: "white: Três xeques no rei adversário." },
    { name: "rei na oitava fila", variant: "racingkings", fen: "8/6K1/1k6/8/8/8/8/8 w - - 0 1", moves: "g7g8", expected: "white: O rei cruzou a oitava fila." },
    { name: "os dois reis na oitava", variant: "racingkings", fen: "8/1k4K1/8/8/8/8/8/8 w - - 0 1", moves: "g7g8 b7b8", expected: "draw: Os dois reis chegaram juntos." },
    { name: "afogamento na corrida", variant: "racingkings", fen: "1r6/8/8/7k/8/8/7r/K7 w - - 0 1", moves: "", expected: "draw: Afogamento." },
    { name: "mate no 960", variant: "chess960", fen: "6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1", moves: "a1a8", expected: "white: Xeque-mate." },
    { name: "afogamento", variant: "chess960", fen: "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", moves: "", expected: "draw: Afogamento." },
    { name: "material insuficiente", variant: "chess960", fen: "8/8/8/4k3/8/8/4K3/8 w - - 0 1", moves: "", expected: "draw: Material insuficiente." },
  ];
  // The board shows a variant's start before ffish loads, so it must be ffish's own.
  const { FRIENDLY_VARIANTS } = await import("@/lib/friendly/variants");
  for (const v of FRIENDLY_VARIANTS) {
    if (v.chess960) continue;
    const board = new ff.Board(v.engineVariant);
    if (board.fen() !== v.start) errors.push(`amistoso: o início de ${v.id} é "${v.start}", o do ffish é "${board.fen()}"`);
    board.delete();
  }
  for (const c of cases) {
    const variant = findVariant(c.variant);
    if (!variant) {
      errors.push(`amistoso (${c.name}): a variante ${c.variant} não existe`);
      continue;
    }
    const board = new ff.Board(variant.engineVariant, c.fen ?? variant.start, Boolean(variant.chess960));
    const illegal = c.moves.split(" ").filter(Boolean).find((m) => !board.push(m));
    const outcome = board.isGameOver() ? describeOutcome(variant, board.fen(), board.result(), board.isInsufficientMaterial(), "white") : null;
    board.delete();
    const got = illegal ? `lance ilegal ${illegal}` : outcome ? `${outcome.winner}: ${outcome.reason}` : "a partida não acabou";
    if (got !== c.expected) errors.push(`amistoso (${c.name}): esperava "${c.expected}", veio "${got}"`);
  }
  console.log(`amistoso: ${cases.length} desfechos checados`);

  // At every level the search takes a win in one whenever there is one,
  // whatever move it picks among the near-best; from Médio up it stops a win
  // in one; and a search cut short by its clock leaves the board as it found it.
  const { searchBest } = await import("@/lib/friendly/search");
  const { FRIENDLY_LEVELS } = await import("@/lib/friendly/levels");
  const wins: { name: string; variant: string; fen: string }[] = [
    { name: "rei sobe ao centro", variant: "kingofthehill", fen: "8/8/4k3/8/8/8/8/4K3 b - - 0 1" },
    { name: "terceiro xeque", variant: "3check", fen: "r3k3/8/8/8/8/8/8/4K3 b - - 3+1 0 1" },
    { name: "rei chega à oitava", variant: "racingkings", fen: "8/1k6/8/8/8/8/8/6K1 b - - 0 1" },
    { name: "mate em um", variant: "chess960", fen: "6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1" },
  ];
  for (const c of wins) {
    const variant = findVariant(c.variant)!;
    for (const level of FRIENDLY_LEVELS) {
      for (let run = 0; run < 3; run++) {
        const board = new ff.Board(variant.engineVariant, c.fen, Boolean(variant.chess960));
        const mover = board.turn() ? "1-0" : "0-1";
        const move = searchBest(board, variant, 100, level.depth);
        const won = move !== null && board.push(move) && board.isGameOver() && board.result() === mover;
        board.delete();
        if (!won) errors.push(`amistoso (${c.name}, ${level.name}): o computador jogou ${move ?? "nada"} e não venceu`);
      }
    }
  }
  // The white king on e3 reaches d4 or e4 next move; only the rook on the fourth rank stops both.
  const koth = findVariant("kingofthehill")!;
  for (const level of FRIENDLY_LEVELS.filter((l) => l.depth >= 2)) {
    for (let run = 0; run < 3; run++) {
      const board = new ff.Board(koth.engineVariant, "r6k/8/8/8/8/4K3/8/8 b - - 0 1", false);
      const move = searchBest(board, koth, 100, level.depth);
      board.delete();
      if (move !== "a8a4") errors.push(`amistoso (defesa, ${level.name}): o computador jogou ${move ?? "nada"}, não a8a4, e o rei branco sobe ao centro`);
    }
  }
  const threeCheck = findVariant("3check")!;
  const busy = new ff.Board(threeCheck.engineVariant, threeCheck.start, false);
  busy.pushMoves("e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5");
  const before = `${busy.fen()} | ${busy.moveStack()}`;
  const legal = busy.legalMoves().split(" ");
  const cut = searchBest(busy, threeCheck, 5, 6);
  if (`${busy.fen()} | ${busy.moveStack()}` !== before) errors.push("amistoso: a busca interrompida pelo relógio mexeu no tabuleiro");
  if (!cut || !legal.includes(cut)) errors.push(`amistoso: a busca interrompida devolveu ${cut ?? "nada"}, que não é lance legal`);
  busy.delete();
  console.log(`amistoso: ${wins.length} vitórias em um lance em ${FRIENDLY_LEVELS.length} níveis, uma defesa e uma busca interrompida checadas`);
}

if (errors.length) {
  console.error(`\n${errors.length} problema(s):`);
  for (const e of [...new Set(errors)].slice(0, 60)) console.error(" - " + e);
  process.exit(1);
}
console.log(`\nOK: ${lessons} lições validadas (${RUNS} construções cada).`);
