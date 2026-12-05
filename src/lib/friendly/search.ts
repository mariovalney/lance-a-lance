/**
 * The friendly games' opponent: material plus the variant's own goal, searched
 * by alpha-beta to a time budget. It runs inside the friendly worker, on an ffish
 * board of its own, and the validator runs it on Node (`ONLY=amistoso`).
 */
import type { Board } from "ffish-es6";
import type { FriendlyVariant } from "./variants";

/* ------------------------------- evaluation ------------------------------- */

const PV: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const MATE = 1_000_000;
const INF = MATE * 4;
/** Past this, a score is a win or a loss the search has seen to its end. */
const MATE_BOUND = MATE - 1000;

/** How far the king is pulled toward the four central squares (King of the Hill). */
const KOTH_PULL = 22;
/** Reward per rank a king has advanced (Racing Kings). */
const RK_RANK = 34;
/** Value of having delivered 0, 1 or 2 checks (Three-check); the third ends it. */
const CHECK_BONUS = [0, 70, 210];

const CENTER_FILES = [3, 4];
const CENTER_RANKS = [4, 5];

function axisDistance(value: number, targets: number[]): number {
  let best = 8;
  for (const t of targets) best = Math.min(best, Math.abs(value - t));
  return best;
}

/** King of the Hill: a Chebyshev pull toward d4/e4/d5/e5. */
function centerPull(file: number, rank: number): number {
  const dist = Math.max(axisDistance(file, CENTER_FILES), axisDistance(rank, CENTER_RANKS));
  return (5 - dist) * KOTH_PULL;
}

/** Material plus the variant's own goal, always from White's point of view. */
function evalWhite(board: Board, variant: FriendlyVariant): number {
  const fen = board.fen();
  const sp = fen.indexOf(" ");
  const placement = fen.slice(0, sp);

  let score = 0;
  let wkf = 0,
    wkr = 0,
    bkf = 0,
    bkr = 0;
  let file = 0;
  let rank = 8;
  for (let i = 0; i < placement.length; i++) {
    const ch = placement[i];
    if (ch === "/") {
      rank--;
      file = 0;
      continue;
    }
    const code = ch.charCodeAt(0);
    if (code >= 49 && code <= 56) {
      file += code - 48;
      continue;
    }
    const white = ch <= "Z";
    const type = white ? ch.toLowerCase() : ch;
    score += white ? PV[type] ?? 0 : -(PV[type] ?? 0);
    if (type === "k") {
      if (white) {
        wkf = file;
        wkr = rank;
      } else {
        bkf = file;
        bkr = rank;
      }
    }
    file++;
  }

  switch (variant.id) {
    case "kingofthehill":
      score += centerPull(wkf, wkr) - centerPull(bkf, bkr);
      break;
    case "racingkings":
      score += (wkr - 1) * RK_RANK - (bkr - 1) * RK_RANK;
      break;
    case "3check": {
      const field = fen.slice(sp + 1).split(" ").find((x) => x.indexOf("+") > 0);
      if (field) {
        const [w, b] = field.split("+").map(Number);
        score += (CHECK_BONUS[3 - w] ?? 0) - (CHECK_BONUS[3 - b] ?? 0);
      }
      break;
    }
  }
  return score;
}

/* --------------------------------- search --------------------------------- */

/** Moves within this many centipawns of the best are played interchangeably. */
const VARIETY = 16;

let nodes = 0;
// The time cut-off bails by returning, never by throwing: a thrown abort would
// skip the board.pop() calls on the way up and leave the live board corrupt.
let timedOut = false;

function leafEval(board: Board, variant: FriendlyVariant): number {
  return (board.turn() ? 1 : -1) * evalWhite(board, variant);
}

/** Captures first: cheap ordering that lets alpha-beta prune far more. */
function ordered(board: Board): string[] {
  const moves = board.legalMoves().split(" ").filter(Boolean);
  return moves
    .map((m) => ({ m, c: board.isCapture(m) ? 1 : 0 }))
    .sort((a, b) => b.c - a.c)
    .map((x) => x.m);
}

function negamax(
  board: Board,
  variant: FriendlyVariant,
  depth: number,
  alpha: number,
  beta: number,
  deadline: number,
  ply: number,
): number {
  if (board.isGameOver()) {
    const r = board.result();
    if (r === "1/2-1/2") return 0;
    // Whoever is to move has just been checkmated or lost the variant's race.
    return -MATE + ply;
  }
  if (depth <= 0) return leafEval(board, variant);

  let best = -INF;
  for (const m of ordered(board)) {
    board.push(m);
    const v = -negamax(board, variant, depth - 1, -beta, -alpha, deadline, ply + 1);
    board.pop();
    // Bail only after the pop, so every push is undone as the stack unwinds.
    if (timedOut) return best;
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
    if ((++nodes & 2047) === 0 && Date.now() > deadline) {
      timedOut = true;
      return best;
    }
  }
  return best;
}

/**
 * Iterative deepening to `maxDepth` moves or the time budget, whichever comes
 * first. Each root move is searched on a full window so the scores stay
 * comparable, then one of the near-best is picked at random, which keeps the
 * opponent from repeating the same game every time. Never among wins or losses
 * it can see: a win goes by its shortest road and a loss is put off as long as
 * it can be.
 */
export function searchBest(board: Board, variant: FriendlyVariant, budgetMs: number, maxDepth: number): string | null {
  let moves = board.legalMoves().split(" ").filter(Boolean);
  if (!moves.length) return null;
  if (moves.length === 1) return moves[0];

  nodes = 0;
  timedOut = false;
  const deadline = Date.now() + budgetMs;
  let scored = moves.map((m) => ({ m, s: 0 }));

  for (let depth = 1; depth <= maxDepth; depth++) {
    const round: { m: string; s: number }[] = [];
    let aborted = false;
    for (const m of moves) {
      board.push(m);
      const s = -negamax(board, variant, depth - 1, -INF, INF, deadline, 1);
      board.pop();
      if (timedOut) {
        aborted = true;
        break;
      }
      round.push({ m, s });
    }
    // A half-finished depth is thrown away; the last full depth still stands.
    if (aborted) break;
    round.sort((a, b) => b.s - a.s);
    scored = round;
    // Search the best moves first next time: deeper cut-offs, better play.
    moves = round.map((x) => x.m);
    if (Date.now() > deadline) break;
  }

  const best = scored[0].s;
  const slack = Math.abs(best) >= MATE_BOUND ? 0 : VARIETY;
  const top = scored.filter((x) => x.s >= best - slack);
  return top[Math.floor(Math.random() * top.length)].m;
}
