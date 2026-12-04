/**
 * The friendly games run entirely here: ffish.js (Fairy-Stockfish compiled to
 * WebAssembly) provides the rules for every variant, and a small alpha-beta
 * search over the same board is the opponent. Both load only when a game
 * starts, so nothing of this reaches the main bundle, and nothing touches the
 * progress API: friendly games are never rated, saved or counted.
 *
 * ffish and its ~900 KB wasm are a separate chunk, pulled on demand.
 */
import Module, { type Board, type FairyStockfish } from "ffish-es6";
import wasmUrl from "ffish-es6/ffish.wasm?url";
import { FILES } from "@/lib/chess/squares";
import type { FriendlyVariant } from "./variants";

let ffishPromise: Promise<FairyStockfish> | null = null;

/** Loads Fairy-Stockfish once and reuses it for every later game. */
function loadFfish(): Promise<FairyStockfish> {
  if (!ffishPromise) {
    ffishPromise = Module({ locateFile: () => wasmUrl });
  }
  return ffishPromise;
}

export type FriendlyColor = "white" | "black";

export interface FriendlyOutcome {
  winner: FriendlyColor | "draw";
  humanWon: boolean;
  /** A short, variant-aware line for the result card. */
  reason: string;
}

/* ------------------------------- evaluation ------------------------------- */

const PV: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const MATE = 1_000_000;
const INF = MATE * 4;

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

const MAX_DEPTH = 6;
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
 * Iterative deepening to a time budget. Each root move is searched on a full
 * window so the scores stay comparable, then one of the near-best is picked at
 * random, which keeps the opponent from repeating the same game every time.
 */
function searchBest(board: Board, variant: FriendlyVariant, budgetMs: number): string | null {
  let moves = board.legalMoves().split(" ").filter(Boolean);
  if (!moves.length) return null;
  if (moves.length === 1) return moves[0];

  nodes = 0;
  timedOut = false;
  const deadline = Date.now() + budgetMs;
  let scored = moves.map((m) => ({ m, s: 0 }));

  for (let depth = 1; depth <= MAX_DEPTH; depth++) {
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

  const top = scored.filter((x) => x.s >= scored[0].s - VARIETY);
  return top[Math.floor(Math.random() * top.length)].m;
}

/* ------------------------------ Chess960 setup ---------------------------- */

/** A random legal Chess960 back rank: bishops on opposite colours, king between the rooks. */
function random960Fen(): string {
  const slots: (string | null)[] = Array(8).fill(null);
  const rand = (n: number) => Math.floor(Math.random() * n);
  const empties = () => slots.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0);

  slots[[0, 2, 4, 6][rand(4)]] = "b";
  slots[[1, 3, 5, 7][rand(4)]] = "b";
  let e = empties();
  slots[e[rand(e.length)]] = "q";
  e = empties();
  slots[e[rand(e.length)]] = "n";
  e = empties();
  slots[e[rand(e.length)]] = "n";
  const [r1, k, r2] = empties();
  slots[r1] = "r";
  slots[k] = "k";
  slots[r2] = "r";

  const back = slots.join("");
  return `${back}/pppppppp/8/8/8/8/PPPPPPPP/${back.toUpperCase()} w KQkq - 0 1`;
}

/* --------------------------------- engine --------------------------------- */

export class FriendlyEngine {
  readonly humanColor: FriendlyColor = "white";
  readonly variant: FriendlyVariant;
  lastMove: [string, string] | null = null;

  private readonly ff: FairyStockfish;
  private readonly board: Board;
  private legal: string[] = [];
  private occupied: Record<string, "w" | "b"> = {};
  private disposed = false;

  private constructor(ff: FairyStockfish, variant: FriendlyVariant) {
    this.ff = ff;
    this.variant = variant;
    const start = variant.chess960 ? random960Fen() : ff.startingFen(variant.engineVariant);
    this.board = new ff.Board(variant.engineVariant, start, Boolean(variant.chess960));
    this.refresh();
  }

  static async create(variant: FriendlyVariant): Promise<FriendlyEngine> {
    const ff = await loadFfish();
    return new FriendlyEngine(ff, variant);
  }

  private refresh(): void {
    this.legal = this.board.legalMoves().split(" ").filter(Boolean);
    this.occupied = {};
    const fen = this.board.fen();
    const placement = fen.slice(0, fen.indexOf(" "));
    let file = 0;
    let rank = 8;
    for (const ch of placement) {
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
      this.occupied[`${FILES[file]}${rank}`] = ch <= "Z" ? "w" : "b";
      file++;
    }
  }

  get fen(): string {
    return this.board.fen();
  }

  get turn(): FriendlyColor {
    return this.board.turn() ? "white" : "black";
  }

  get ply(): number {
    return this.board.gamePly();
  }

  get over(): boolean {
    return this.board.isGameOver();
  }

  get isHumanTurn(): boolean {
    return !this.over && this.turn === this.humanColor;
  }

  colorAt(square: string): "w" | "b" | undefined {
    return this.occupied[square];
  }

  /** The squares a piece may legally reach, for the move dots. */
  targetsFrom(from: string): string[] {
    const set = new Set<string>();
    for (const m of this.legal) if (m.startsWith(from)) set.add(m.slice(2, 4));
    return [...set];
  }

  /** Three-check only: how many checks each side has delivered so far. */
  get checksGiven(): { white: number; black: number } | null {
    if (this.variant.id !== "3check") return null;
    const field = this.board.fen().split(" ").find((x) => x.indexOf("+") > 0);
    if (!field) return null;
    const [w, b] = field.split("+").map(Number);
    return { white: 3 - w, black: 3 - b };
  }

  private resolve(from: string, to: string): string | null {
    const direct = `${from}${to}`;
    if (this.legal.includes(direct)) return direct;
    // A pawn reaching the last rank promotes; a friendly game always queens.
    for (const p of ["q", "r", "b", "n"]) if (this.legal.includes(direct + p)) return direct + p;
    return null;
  }

  tryHumanMove(from: string, to: string): boolean {
    if (!this.isHumanTurn) return false;
    const uci = this.resolve(from, to);
    if (!uci) return false;
    this.board.push(uci);
    this.lastMove = [from, to];
    this.refresh();
    return true;
  }

  async computerMove(budgetMs = 650): Promise<[string, string] | null> {
    if (this.over || this.turn === this.humanColor) return null;
    // Yield once so React paints the "thinking" state before the search blocks.
    await new Promise((r) => setTimeout(r, 20));
    if (this.disposed) return null;

    // Search on a throwaway copy of the position, so nothing the search does can
    // ever corrupt the live game.
    const scratch = new this.ff.Board(this.variant.engineVariant, this.board.fen(), Boolean(this.variant.chess960));
    let uci: string | null = null;
    try {
      uci = searchBest(scratch, this.variant, budgetMs);
    } catch {
      uci = null;
    } finally {
      scratch.delete();
    }
    // A search that comes back empty must still not stall the game.
    if (!uci) {
      const legal = this.board.legalMoves().split(" ").filter(Boolean);
      if (!legal.length) return null;
      uci = legal[Math.floor(Math.random() * legal.length)];
    }

    const move: [string, string] = [uci.slice(0, 2), uci.slice(2, 4)];
    this.board.push(uci);
    this.lastMove = move;
    this.refresh();
    return move;
  }

  outcome(): FriendlyOutcome | null {
    if (!this.over) return null;
    const r = this.board.result();
    if (r === "1/2-1/2") return { winner: "draw", humanWon: false, reason: this.drawReason() };
    const winner: FriendlyColor = r === "1-0" ? "white" : "black";
    return { winner, humanWon: winner === this.humanColor, reason: this.winReason(winner) };
  }

  private winReason(winner: FriendlyColor): string {
    switch (this.variant.id) {
      case "kingofthehill": {
        const king = winner === "white" ? "K" : "k";
        return this.kingOnCenter(king) ? "O rei alcançou o centro." : "Xeque-mate.";
      }
      case "3check":
        return "Três xeques no rei adversário.";
      case "racingkings":
        return "O rei cruzou a oitava fila.";
      default:
        return "Xeque-mate.";
    }
  }

  private drawReason(): string {
    if (this.variant.id === "racingkings") return "Os dois reis chegaram juntos.";
    return this.board.isInsufficientMaterial() ? "Material insuficiente." : "Rei afogado.";
  }

  private kingOnCenter(kingChar: string): boolean {
    const center = this.variant.chess960 ? [] : ["d4", "e4", "d5", "e5"];
    return center.some((sq) => this.occupied[sq] === (kingChar === "K" ? "w" : "b"));
  }

  dispose(): void {
    this.disposed = true;
    try {
      this.board.delete();
    } catch {
      // The wasm object is gone with the page anyway.
    }
  }
}
