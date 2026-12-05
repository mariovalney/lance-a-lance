/**
 * The friendly (unrated) variants. ffish.js (Fairy-Stockfish compiled to wasm)
 * provides the rules and a small alpha-beta search over the same board is the
 * opponent, both loaded only inside the friendly section. Nothing here touches
 * the rest of the app: no rating, no history, no stored game.
 *
 * `engineVariant` is the UCI_Variant name ffish.js uses. Chess960 is the odd
 * one: it rides on the standard variant with the 960 flag set and a shuffled
 * starting rank, not a variant name of its own.
 */
export interface FriendlyVariant {
  id: string;
  name: string;
  /** One line: how the game is won. */
  goal: string;
  /** UCI_Variant for ffish.js and Fairy-Stockfish. */
  engineVariant: string;
  /** The starting FEN as ffish writes it (the validator checks), shown while ffish loads. */
  start?: string;
  /** Standard rules on a shuffled first rank, with castling the rooks' files decide. No `start`: each game draws one. */
  chess960?: boolean;
}

export const FRIENDLY_VARIANTS: readonly FriendlyVariant[] = [
  {
    id: "kingofthehill",
    name: "Rei da Colina",
    goal: "Leve seu rei a uma das quatro casas centrais para vencer.",
    engineVariant: "kingofthehill",
    start: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  },
  {
    id: "3check",
    name: "Três xeques",
    goal: "Dê três xeques no adversário e a partida é sua.",
    engineVariant: "3check",
    start: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 3+3 0 1",
  },
  {
    id: "racingkings",
    name: "Corrida de Reis",
    goal: "Ninguém pode dar xeque. Leve o rei à última fila primeiro.",
    engineVariant: "racingkings",
    start: "8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1",
  },
  {
    id: "chess960",
    name: "Xadrez 960",
    goal: "A primeira fila começa embaralhada. Vence quem der mate.",
    engineVariant: "chess",
    chess960: true,
  },
];

export function findVariant(id: string): FriendlyVariant | undefined {
  return FRIENDLY_VARIANTS.find((v) => v.id === id);
}
