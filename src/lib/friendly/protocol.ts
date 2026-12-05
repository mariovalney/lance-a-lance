/** What the friendly worker and the screen send each other. */
import type { FriendlyVariant } from "./variants";

/** A move with what its sound needs: `captured` is the piece taken, as chess.js names it. */
export interface FriendlyMove {
  uci: string;
  from: string;
  to: string;
  san: string;
  captured?: string;
}

export interface PositionInfo {
  fen: string;
  over: boolean;
  /** ffish's: "1-0", "0-1", "1/2-1/2", or "*" while the game goes on. */
  result: string;
  insufficient: boolean;
}

/** A position and every legal move in it, each with the position it leads to. */
export interface Position extends PositionInfo {
  moves: { move: FriendlyMove; after: PositionInfo }[];
}

/** How the computer picks its move: a search `depth` moves deep within `ms`, or, by chance, a random move. */
export interface Think {
  ms: number;
  depth: number;
  randomMove: number;
}

/**
 * A whole game, replayed from its start each time, so the worker keeps nothing
 * between requests. With `think`, the side to move plays the computer's move.
 */
export interface Ask {
  id: number;
  variant: FriendlyVariant;
  /** The starting FEN; null is the variant's usual one. */
  start: string | null;
  moves: string[];
  think?: Think;
}

export type Answer =
  | { id: number; start: string; played: FriendlyMove | null; position: Position }
  | { id: number; error: string };
