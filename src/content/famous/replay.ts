import { Chess, type Move } from "chess.js";
import type { Square } from "@/lib/chess/squares";
import { uciOf } from "@/lib/chess/game";
import type { FamousGame } from "@/content/famous/types";

export interface FamousPosition {
  fen: string;
  /** The move that led here; none at the start. */
  move: Move | null;
  lastMove: [Square, Square] | null;
}

/** Every position of the game, from where it started (ply 0) to the last. */
export function positionsOf(game: FamousGame): FamousPosition[] {
  const chess = new Chess(game.start);
  const out: FamousPosition[] = [{ fen: chess.fen(), move: null, lastMove: null }];
  for (const { san } of game.moves) {
    const move = chess.move(san);
    out.push({ fen: chess.fen(), move, lastMove: [move.from as Square, move.to as Square] });
  }
  return out;
}

/** A line written in SAN, as UCI from `fen`, for the board that plays it. */
export function lineUci(fen: string, sans: string[]): string[] {
  const chess = new Chess(fen);
  return sans.map((san) => uciOf(chess.move(san)));
}
