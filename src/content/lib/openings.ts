import type { BoardSpec, DemoFrame, MoveInfo, Screen } from "@/content/types";
import { hangingPieces } from "@/content/lib/analysis";
import { afterMove, boardFor } from "@/content/lib/positions";
import { legalMoves, load, playLine, uciOf } from "@/lib/chess/game";
import { readMove } from "@shared/notation";
import { START_FEN, type Square } from "@/lib/chess/squares";
import { shuffle } from "@/lib/random";

/**
 * The opening lessons write their lines in SAN, as books do ("e4 e5 Nf3"),
 * and the screens take UCI. A line is a string of SAN played from the start
 * (or after `from`), or already a list of UCI moves.
 */
export type Moves = string | string[];

/** UCI moves of a line in SAN, played after the UCI moves `from`. */
export function uci(sans: string, from: string[] = []): string[] {
  const game = load(fenAfter(from));
  return sans
    .split(/\s+/)
    .filter(Boolean)
    .map((san) => {
      try {
        return uciOf(game.move(san));
      } catch {
        throw new Error(`${san} is not legal after ${[...from].join(" ")} ${game.history().join(" ")}`);
      }
    });
}

export function toUci(moves: Moves): string[] {
  return typeof moves === "string" ? uci(moves) : moves;
}

/** FEN after playing UCI moves from the start. */
export function fenAfter(moves: Moves): string {
  const list = toUci(moves);
  if (!list.length) return START_FEN;
  const res = playLine(START_FEN, list);
  if (!res) throw new Error(`bad line ${list.join(" ")}`);
  return res.fens[res.fens.length - 1];
}

export function lastOf(moves: Moves): [Square, Square] | undefined {
  const list = toUci(moves);
  const m = list[list.length - 1];
  return m ? [m.slice(0, 2) as Square, m.slice(2, 4) as Square] : undefined;
}

/** One step of a demonstration written in SAN. */
export interface DemoStep extends Omit<DemoFrame, "moves" | "fen"> {
  /** Moves in SAN, from where the step before left the board. */
  san?: string;
  /** Starts this step over from the position after these moves (SAN from the start). */
  from?: string;
}

/** A demonstration in SAN, from the position after `start`. */
export function demo(start: Moves, steps: DemoStep[]): DemoFrame[] {
  let played = toUci(start);
  return steps.map(({ san, from, ...draw }) => {
    const frame: DemoFrame = { ...draw };
    if (from !== undefined) {
      played = uci(from);
      frame.fen = fenAfter(played);
    }
    if (san) {
      frame.moves = uci(san, played);
      played = [...played, ...frame.moves];
    }
    return frame;
  });
}

/** The board of an explanation, at the position after `moves`. */
export function boardAfter(moves: Moves, extra: Omit<BoardSpec, "fen"> = {}): BoardSpec & { fen: string } {
  return { fen: fenAfter(moves), ...extra };
}

interface LineSpec {
  key: string;
  prompt: string;
  before: Moves;
  /** The player's moves and the replies, starting with the player. */
  line: Moves;
  comments: string[];
  success: string;
  note: string;
  mate?: boolean;
}

/** Play a line of the opening: each move checked, the replies automatic, a comment after each move. */
export function lineScreen(s: LineSpec): Screen {
  const before = toUci(s.before);
  const line = typeof s.line === "string" ? uci(s.line, before) : s.line;
  const fen = fenAfter(before);
  const expected = (plyIndex: number): string | null => {
    const at = fenAfter([...before, ...line.slice(0, plyIndex * 2)]);
    const m = legalMoves(at).find((x) => uciOf(x) === line[plyIndex * 2]);
    return m ? m.san : null;
  };
  return {
    kind: "sequence",
    key: s.key,
    prompt: s.prompt,
    board: boardFor(fen, { lastMove: lastOf(before) }),
    line,
    anyMateAtEnd: s.mate,
    comments: s.comments,
    wrong: (m, i) => {
      const exp = expected(i);
      return `\`${m.san}\` não é o lance da linha. ${exp ? `O próximo é \`${exp}\`: ${s.comments[i] ?? ""}` : ""}`.trim();
    },
    success: s.success,
    mistakeNote: s.note,
  };
}

/** A question with one right answer; `explain` says why, after it is answered. */
export function quiz(key: string, q: string, a: string, others: string[], note: string, explain?: string): Screen {
  return {
    kind: "choice",
    key,
    prompt: q,
    options: shuffle([a, ...others]).map((t) => ({ id: t, label: t })),
    correct: a,
    explain: explain ?? `${a}.`,
    mistakeNote: note,
  };
}

/** "Defend your pawn/piece" in an opening position. */
export function keepEverythingSafe(key: string, before: Moves, prompt: string, target: Square, note: string): Screen {
  const fen = fenAfter(before);
  const color = fen.split(" ")[1] as "w" | "b";
  const ok = (m: Parameters<typeof afterMove>[1]) => hangingPieces(afterMove(fen, m)!.fen(), color).length === 0;
  const sol = legalMoves(fen).find((m) => ok(m))!;
  return {
    kind: "move",
    key,
    prompt,
    board: boardFor(fen, { lastMove: lastOf(before), marks: { [target]: "focus" } }),
    accept: (m) => ok(m),
    solution: uciOf(sol),
    wrong: (m) => `Depois de \`${m.san}\`, o peão de \`${target}\` (ou outra peça) fica sem proteção.`,
    success: "Tudo protegido. Na abertura, um peão a menos já pesa.",
    mistakeNote: note,
  };
}

/** A choice of the next move in a line, each option checked to be legal. */
export function nextMove(
  key: string,
  before: Moves,
  prompt: string,
  options: string[],
  correct: string,
  explain: string,
  note: string,
  orientation?: "white" | "black",
): Screen {
  const fen = fenAfter(before);
  const legal = new Set(legalMoves(fen).map((m) => m.san));
  for (const san of options) if (!legal.has(san)) throw new Error(`${san} is not legal after ${toUci(before).join(" ")}`);
  return {
    kind: "choice",
    key,
    prompt,
    board: boardFor(fen, { lastMove: lastOf(before), ...(orientation ? { orientation } : {}) }),
    options: shuffle(options).map((san) => ({ id: san, label: san, mono: true })),
    correct,
    explain,
    mistakeNote: note,
  };
}

/**
 * Play the move that carries the idea. `san` may list several moves that all
 * carry it; `success` may then say something about the one played.
 */
export function ideaMove(
  key: string,
  before: Moves,
  prompt: string,
  san: string | string[],
  wrong: string | ((m: MoveInfo) => string),
  success: string | ((m: MoveInfo) => string),
  note: string,
): Screen {
  const fen = fenAfter(before);
  const accepted = typeof san === "string" ? [san] : san;
  const move = legalMoves(fen).find((m) => m.san === accepted[0]);
  for (const s of accepted) if (!legalMoves(fen).some((m) => m.san === s)) throw new Error(`${s} is not legal after ${toUci(before).join(" ")}`);
  return {
    kind: "move",
    key,
    prompt,
    board: boardFor(fen, { lastMove: lastOf(before) }),
    accept: (m) => accepted.includes(m.san),
    solution: uciOf(move!),
    wrong: (m) => (typeof wrong === "function" ? wrong(m) : `\`${m.san}\` (${readMove(m)}) não é o lance. ${wrong}`),
    success,
    mistakeNote: note,
  };
}

/** Tap the pieces or squares the idea is about. */
export function tapIdea(
  key: string,
  before: Moves,
  prompt: string,
  targets: Square[],
  wrong: string,
  success: string,
  note: string,
  orientation?: "white" | "black",
): Screen {
  const fen = fenAfter(before);
  const board = boardFor(fen, { lastMove: lastOf(before), ...(orientation ? { orientation } : {}) });
  if (targets.length > 1) return { kind: "tapAll", key, prompt, board, targets, wrong: () => wrong, success, mistakeNote: note };
  return {
    kind: "tap",
    key,
    prompt,
    board,
    targets,
    wrong: () => wrong,
    success,
    reveal: { [targets[0]]: "hint" },
    mistakeNote: note,
  };
}
