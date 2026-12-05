/**
 * A friendly game as the screen sees it. The rules and the opponent run in a
 * Web Worker (`worker.ts`), and every position comes back with each legal move
 * and where it leads, so the player's own move is played at once, without a
 * round trip. Nothing here touches the progress API: friendly games are never
 * rated, saved or counted.
 */
import { isWhitePiece, parsePlacement, type PieceChar } from "@/lib/chess/fen";
import type { Square } from "@/lib/chess/squares";
import type { FriendlyLevel } from "./levels";
import { describeOutcome, resignation, type FriendlyColor, type FriendlyOutcome } from "./outcome";
import type { Answer, Ask, FriendlyMove, Position } from "./protocol";
import type { FriendlyVariant } from "./variants";

/** The longest the computer searches a move; the easier levels stop sooner, at their depth. */
const THINK_MS = 650;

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

/** Where a game starts: the variant's usual position, or a new Chess960 rank each game. */
export function startingFen(variant: FriendlyVariant): string {
  return variant.start ?? random960Fen();
}

/* --------------------------------- worker --------------------------------- */

type Answered = Exclude<Answer, { error: string }>;

/** The worker, shared by the games played on one screen, so a new game starts at once. */
export class FriendlySearcher {
  private readonly worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  private readonly waiting = new Map<number, { resolve: (answer: Answered) => void; reject: (error: Error) => void }>();
  private nextId = 0;
  private failed: Error | null = null;

  constructor() {
    this.worker.onmessage = (e: MessageEvent<Answer>) => {
      const waiter = this.waiting.get(e.data.id);
      if (!waiter) return;
      this.waiting.delete(e.data.id);
      if ("error" in e.data) waiter.reject(new Error(e.data.error));
      else waiter.resolve(e.data);
    };
    this.worker.onerror = () => this.fail(new Error("friendly worker failed"));
  }

  ask(request: Omit<Ask, "id">): Promise<Answered> {
    if (this.failed) return Promise.reject(this.failed);
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.waiting.set(id, { resolve, reject });
      this.worker.postMessage({ ...request, id } satisfies Ask);
    });
  }

  /** Whether the worker itself failed, so the next game needs a new one. */
  get broken(): boolean {
    return this.failed !== null;
  }

  private fail(error: Error): void {
    this.failed = error;
    for (const waiter of this.waiting.values()) waiter.reject(error);
    this.waiting.clear();
  }

  dispose(): void {
    this.fail(new Error("friendly worker closed"));
    this.worker.terminate();
  }
}

/* ---------------------------------- game ---------------------------------- */

/** The computer's move, kept apart from the game until the screen plays it. */
export interface FriendlyReply {
  move: FriendlyMove;
  position: Position;
}

export class FriendlyEngine {
  readonly humanColor: FriendlyColor = "white";
  readonly variant: FriendlyVariant;
  readonly level: FriendlyLevel;
  lastMove: [string, string] | null = null;
  /** The moves played, in SAN, for the move list. */
  readonly sans: string[] = [];

  private readonly searcher: FriendlySearcher;
  private readonly start: string;
  private readonly moves: string[] = [];
  private position: Position;
  private pieces: Map<Square, PieceChar>;
  private resigned = false;

  private constructor(variant: FriendlyVariant, level: FriendlyLevel, searcher: FriendlySearcher, start: string, position: Position) {
    this.variant = variant;
    this.level = level;
    this.searcher = searcher;
    this.start = start;
    this.position = position;
    this.pieces = parsePlacement(position.fen);
  }

  /** `start` comes from `startingFen`, so the board can show it before the worker answers. */
  static async create(variant: FriendlyVariant, level: FriendlyLevel, searcher: FriendlySearcher, start: string): Promise<FriendlyEngine> {
    const first = await searcher.ask({ variant, start, moves: [] });
    return new FriendlyEngine(variant, level, searcher, start, first.position);
  }

  get fen(): string {
    return this.position.fen;
  }

  get turn(): FriendlyColor {
    return this.position.fen.split(" ")[1] === "b" ? "black" : "white";
  }

  get ply(): number {
    return this.moves.length;
  }

  get over(): boolean {
    return this.resigned || this.position.over;
  }

  get isHumanTurn(): boolean {
    return !this.over && this.turn === this.humanColor;
  }

  colorAt(square: string): "w" | "b" | undefined {
    const piece = this.pieces.get(square as Square);
    if (!piece) return undefined;
    return isWhitePiece(piece) ? "w" : "b";
  }

  /** The squares a piece may legally reach, for the move dots. */
  targetsFrom(from: string): string[] {
    const set = new Set<string>();
    for (const { move } of this.position.moves) if (move.from === from) set.add(move.to);
    return [...set];
  }

  /** Plays the player's move, or answers null when it is not legal. */
  tryHumanMove(from: string, to: string): FriendlyMove | null {
    if (!this.isHumanTurn) return null;
    const options = this.position.moves.filter(({ move }) => move.from === from && move.to === to);
    // A pawn reaching the last rank promotes; a friendly game always queens.
    const chosen = options.find(({ move }) => move.uci.length === 4 || move.uci.endsWith("q")) ?? options[0];
    if (!chosen) return null;
    this.advance(chosen.move, { ...chosen.after, moves: [] });
    return chosen.move;
  }

  /** Asks the worker for the computer's move. The game stays as it is until `play` takes it. */
  async reply(): Promise<FriendlyReply> {
    if (this.over || this.turn === this.humanColor) throw new Error("not the computer's turn");
    const { depth, randomMove } = this.level;
    const answer = await this.searcher.ask({ variant: this.variant, start: this.start, moves: this.moves, think: { ms: THINK_MS, depth, randomMove } });
    if (!answer.played) throw new Error("no move came back");
    return { move: answer.played, position: answer.position };
  }

  play(reply: FriendlyReply): FriendlyMove {
    this.advance(reply.move, reply.position);
    return reply.move;
  }

  /** The player gives up, which ends the game. */
  resign(): void {
    this.resigned = true;
  }

  private advance(move: FriendlyMove, position: Position): void {
    this.moves.push(move.uci);
    this.sans.push(move.san);
    this.position = position;
    this.pieces = parsePlacement(position.fen);
    this.lastMove = [move.from, move.to];
  }

  outcome(): FriendlyOutcome | null {
    if (this.resigned) return resignation(this.humanColor);
    if (!this.over) return null;
    return describeOutcome(this.variant, this.position.fen, this.position.result, this.position.insufficient, this.humanColor);
  }
}
