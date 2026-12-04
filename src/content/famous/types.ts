import type { BoardSpec, RichString } from "@/content/types";

/**
 * A line that was not played, opened from a move's comment on a board of its
 * own: what a move threatened, or what another move would have run into.
 */
export interface FamousLine {
  /** The button that opens it and the title over its board, such as "E se 10...Ke8?". */
  title: RichString;
  /** Where it starts: the position before the move (another choice there) or after it. */
  from: "before" | "after";
  /** Moves in SAN, both sides, check and mate signs included. */
  moves: string[];
}

/** The sections of the list, in the order the course teaches them (`FAMOUS_TOPICS`). */
export type FamousTopic = "desenvolvimento" | "armadilhas" | "xeques" | "ataque-ao-rei" | "estrategia";

/** One move of a famous game, and the teacher's words on it. */
export interface FamousMove {
  /** The move in SAN, check and mate signs included, as chess.js writes it. */
  san: string;
  /** Why it was played and what it does, about the position after it. */
  text: RichString;
  arrows?: BoardSpec["arrows"];
  marks?: BoardSpec["marks"];
  /** A stretch of the board the comment talks about, such as a passed pawn's way to promotion. */
  area?: BoardSpec["area"];
  lines?: FamousLine[];
}

/** A famous game, commented move by move. */
export interface FamousGame {
  /** Its address, `/famosas/<id>`: lowercase letters, digits and hyphens. */
  id: string;
  /** What chess calls it, or the players when it has no name. */
  title: string;
  white: string;
  black: string;
  /** Where and on what occasion, such as "Paris, numa ópera". */
  place: string;
  year: number;
  result: "1-0" | "0-1" | "1/2-1/2";
  /** How it ended when the last move does not say it: a resignation. */
  ending?: string;
  /** FEN of the position it started from, when not the usual one: a game at odds, White without a piece. */
  start?: string;
  /** The side the board is seen from: the one whose play the game teaches. */
  side: "w" | "b";
  /** The idea it teaches, the section of the list it is in. */
  topic: FamousTopic;
  /** Who played and what to watch: in the list, and again before the first move. */
  intro: RichString;
  moves: FamousMove[];
  /** Where the moves were checked. */
  source: { label: string; href: string };
}
