import { Chess } from "chess.js";
import { ALL_SQUARES, FILES, RANKS, type Square } from "@/lib/chess/squares";
import type { Color } from "@/lib/chess/game";

/**
 * A position set up on the board for a game ("Montar partida"): the pieces of
 * one set, each on a square or put aside, and the side that moves first.
 */

/** A piece as react-chessboard names it: colour, then the piece ("wK", "bP"). */
export type PieceCode = `${Color}${"K" | "Q" | "R" | "B" | "N" | "P"}`;
export type Placement = Partial<Record<Square, PieceCode>>;

const KINDS = ["K", "Q", "R", "B", "N", "P"] as const;
const SET: Record<(typeof KINDS)[number], number> = { K: 1, Q: 1, R: 2, B: 2, N: 2, P: 8 };

export function placementOf(fen: string): Placement {
  const placement: Placement = {};
  fen
    .split(" ")[0]
    .split("/")
    .forEach((row, i) => {
      let file = 0;
      for (const c of row) {
        if (/\d/.test(c)) file += Number(c);
        else {
          placement[`${FILES[file]}${8 - i}` as Square] = `${c === c.toUpperCase() ? "w" : "b"}${c.toUpperCase()}` as PieceCode;
          file++;
        }
      }
    });
  return placement;
}

/** The pieces of the set that are not on the board, in the set's order, White's first. */
export function aside(placement: Placement): { piece: PieceCode; count: number }[] {
  const on = Object.values(placement);
  return (["w", "b"] as const).flatMap((color) =>
    KINDS.map((kind) => {
      const piece = `${color}${kind}` as PieceCode;
      return { piece, count: SET[kind] - on.filter((p) => p === piece).length };
    }).filter((p) => p.count > 0),
  );
}

/** The two kings and nothing else: where they stand, or on their own squares when off the board. */
export function kingsOnly(placement: Placement): Placement {
  const kept: Placement = {};
  for (const [square, piece] of Object.entries(placement)) if (piece[1] === "K") kept[square as Square] = piece;
  for (const [piece, home] of [["wK", "e1"], ["bK", "e8"]] as const) {
    if (Object.values(kept).includes(piece)) continue;
    kept[home in kept ? ALL_SQUARES.find((sq) => !(sq in kept))! : home] = piece;
  }
  return kept;
}

/** The FEN of the set-up position. Castling is allowed where king and rook stand on their squares. */
export function setupFen(placement: Placement, turn: Color): string {
  const rows = [...RANKS].reverse().map((rank) => {
    let row = "";
    let empty = 0;
    for (const file of FILES) {
      const piece = placement[`${file}${rank}` as Square];
      if (!piece) {
        empty++;
        continue;
      }
      if (empty) row += empty;
      empty = 0;
      row += piece[0] === "w" ? piece[1] : piece[1].toLowerCase();
    }
    return empty ? row + empty : row;
  });
  const at = (sq: Square, piece: PieceCode) => placement[sq] === piece;
  const castling = [
    at("e1", "wK") && at("h1", "wR") ? "K" : "",
    at("e1", "wK") && at("a1", "wR") ? "Q" : "",
    at("e8", "bK") && at("h8", "bR") ? "k" : "",
    at("e8", "bK") && at("a8", "bR") ? "q" : "",
  ].join("");
  return `${rows.join("/")} ${turn} ${castling || "-"} - 0 1`;
}

const SIDE: Record<Color, { king: string; side: string }> = {
  w: { king: "O rei branco", side: "as brancas" },
  b: { king: "O rei preto", side: "as pretas" },
};

const capitalized = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Why the position cannot start a game, or null when it can. */
export function setupProblem(placement: Placement, turn: Color): string | null {
  const pieces = Object.values(placement);
  const white = pieces.includes("wK");
  const black = pieces.includes("bK");
  if (!white && !black) return "Faltam os dois reis.";
  if (!white) return "Falta o rei branco.";
  if (!black) return "Falta o rei preto.";
  if (Object.entries(placement).some(([sq, p]) => p[1] === "P" && (sq[1] === "1" || sq[1] === "8"))) {
    return "Peão não pode ficar na primeira nem na última fileira.";
  }
  const other: Color = turn === "w" ? "b" : "w";
  const inCheck = (side: Color) => new Chess(setupFen(placement, side), { skipValidation: true }).isCheck();
  if (inCheck(other)) return inCheck(turn) ? "Os dois reis estão em xeque." : `${SIDE[other].king} está em xeque, então ${SIDE[other].side} é que começam.`;
  const chess = new Chess(setupFen(placement, turn));
  if (chess.isCheckmate()) return `${capitalized(SIDE[turn].side)} já começam em xeque-mate.`;
  if (chess.isStalemate()) return `${capitalized(SIDE[turn].side)} começam sem lance: é afogamento.`;
  if (chess.isInsufficientMaterial()) return "Não sobram peças para dar xeque-mate.";
  return null;
}
