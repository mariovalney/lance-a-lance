/**
 * How a friendly game ended. ffish says who won; the reason is read off the
 * final position, since King of the Hill and Three-check are also won by mate
 * and Racing Kings also ends in stalemate. No wasm here, so the validator can
 * check it on games played in ffish (`ONLY=amistoso`).
 */
import { FILES } from "@/lib/chess/squares";
import type { FriendlyVariant } from "./variants";

export type FriendlyColor = "white" | "black";

export interface FriendlyOutcome {
  winner: FriendlyColor | "draw";
  humanWon: boolean;
  /** A short, variant-aware line for the result card. */
  reason: string;
}

const HILL = ["d4", "e4", "d5", "e5"];

/** Where a king stands: "K" for White's, "k" for Black's. */
function kingSquare(fen: string, king: "K" | "k"): string | null {
  let file = 0;
  let rank = 8;
  for (const ch of fen.slice(0, fen.indexOf(" "))) {
    if (ch === "/") {
      rank--;
      file = 0;
    } else if (ch >= "1" && ch <= "8") {
      file += Number(ch);
    } else {
      if (ch === king) return `${FILES[file]}${rank}`;
      file++;
    }
  }
  return null;
}

/** Three-check: the checks each side has given. ffish writes the ones still to give, "3+3" at the start. */
export function countChecks(fen: string): { white: number; black: number } | null {
  const field = fen.split(" ").find((x) => x.indexOf("+") > 0);
  if (!field) return null;
  const [white, black] = field.split("+").map(Number);
  return { white: 3 - white, black: 3 - black };
}

function winReason(variant: FriendlyVariant, fen: string, winner: FriendlyColor): string {
  switch (variant.id) {
    case "kingofthehill":
      return HILL.includes(kingSquare(fen, winner === "white" ? "K" : "k") ?? "") ? "O rei alcançou o centro." : "Xeque-mate.";
    case "3check":
      return countChecks(fen)?.[winner] === 3 ? "Três xeques no rei adversário." : "Xeque-mate.";
    case "racingkings":
      return "O rei cruzou a oitava fila.";
    default:
      return "Xeque-mate.";
  }
}

function drawReason(variant: FriendlyVariant, fen: string, insufficientMaterial: boolean): string {
  const race = variant.id === "racingkings" && kingSquare(fen, "K")?.endsWith("8") && kingSquare(fen, "k")?.endsWith("8");
  if (race) return "Os dois reis chegaram juntos.";
  return insufficientMaterial ? "Material insuficiente." : "Afogamento.";
}

/** The player gave up, so the computer wins. */
export function resignation(humanColor: FriendlyColor): FriendlyOutcome {
  return { winner: humanColor === "white" ? "black" : "white", humanWon: false, reason: "Você abandonou." };
}

/** `result` is ffish's: "1-0", "0-1", "1/2-1/2", or "*" while the game goes on. */
export function describeOutcome(
  variant: FriendlyVariant,
  fen: string,
  result: string,
  insufficientMaterial: boolean,
  humanColor: FriendlyColor,
): FriendlyOutcome | null {
  if (result === "1/2-1/2") return { winner: "draw", humanWon: false, reason: drawReason(variant, fen, insufficientMaterial) };
  if (result !== "1-0" && result !== "0-1") return null;
  const winner: FriendlyColor = result === "1-0" ? "white" : "black";
  return { winner, humanWon: winner === humanColor, reason: winReason(variant, fen, winner) };
}
