/**
 * The friendly games' rules and opponent, off the main thread like the game's
 * Stockfish, so the board keeps animating while the computer thinks. ffish.js
 * (Fairy-Stockfish compiled to WebAssembly, ~900 KB) loads here and nowhere else.
 */
import Module, { type Board, type FairyStockfish, type ModuleOptions } from "ffish-es6";
import wasmUrl from "ffish-es6/ffish.wasm?url";
import { parsePlacement, type PieceChar } from "@/lib/chess/fen";
import type { Square } from "@/lib/chess/squares";
import type { Answer, Ask, FriendlyMove, Position, PositionInfo, Think } from "./protocol";
import { searchBest } from "./search";
import type { FriendlyVariant } from "./variants";

/** Emscripten's hook for loading the wasm by hand, which ffish's typings leave out. */
type Options = ModuleOptions & {
  instantiateWasm(imports: WebAssembly.Imports, done: (instance: WebAssembly.Instance) => void): object;
};

let ffish: Promise<FairyStockfish> | null = null;

/**
 * Loads ffish once. Its glue never reports a wasm that failed to load, which
 * left the game loading forever, so the wasm is loaded here; a failed load is
 * tried again on the next request.
 */
function load(): Promise<FairyStockfish> {
  ffish ??= new Promise<FairyStockfish>((resolve, reject) => {
    const options: Options = {
      instantiateWasm(imports, done) {
        WebAssembly.instantiateStreaming(fetch(wasmUrl), imports).then((r) => done(r.instance), reject);
        return {};
      },
      onAbort: (what) => reject(new Error(String(what))),
    };
    Module(options).then(resolve, reject);
  }).catch((error: unknown) => {
    ffish = null;
    throw error;
  });
  return ffish;
}

function legal(board: Board): string[] {
  return board.legalMoves().split(" ").filter(Boolean);
}

function info(board: Board): PositionInfo {
  return { fen: board.fen(), over: board.isGameOver(), result: board.result(), insufficient: board.isInsufficientMaterial() };
}

function describe(board: Board, uci: string, pieces: Map<Square, PieceChar>): FriendlyMove {
  const to = uci.slice(2, 4);
  // En passant is the one capture with nothing on the square it lands on.
  const captured = board.isCapture(uci) ? (pieces.get(to as Square)?.toLowerCase() ?? "p") : undefined;
  return { uci, from: uci.slice(0, 2), to, san: board.sanMove(uci), captured };
}

function position(board: Board): Position {
  const pieces = parsePlacement(board.fen());
  const moves = legal(board).map((uci) => {
    const move = describe(board, uci, pieces);
    board.push(uci);
    const after = info(board);
    board.pop();
    return { move, after };
  });
  return { ...info(board), moves };
}

/** The computer's move, searched on a copy so nothing the search does can reach the game. */
function think(ff: FairyStockfish, board: Board, variant: FriendlyVariant, how: Think): string | null {
  const moves = legal(board);
  if (!moves.length) return null;
  const random = () => moves[Math.floor(Math.random() * moves.length)];
  if (Math.random() < how.randomMove) return random();
  const scratch = new ff.Board(variant.engineVariant, board.fen(), Boolean(variant.chess960));
  let uci: string | null = null;
  try {
    uci = searchBest(scratch, variant, how.ms, how.depth);
  } catch {
    uci = null;
  } finally {
    scratch.delete();
  }
  // A search that comes back empty must still not stall the game.
  return uci && moves.includes(uci) ? uci : random();
}

self.onmessage = async (e: MessageEvent<Ask>) => {
  const ask = e.data;
  let answer: Answer;
  try {
    const ff = await load();
    const start = ask.start ?? ff.startingFen(ask.variant.engineVariant);
    const board = new ff.Board(ask.variant.engineVariant, start, Boolean(ask.variant.chess960));
    try {
      const illegal = ask.moves.find((m) => !board.push(m));
      if (illegal) throw new Error(`illegal move ${illegal}`);
      let played: FriendlyMove | null = null;
      if (ask.think && !board.isGameOver()) {
        const uci = think(ff, board, ask.variant, ask.think);
        if (uci) {
          played = describe(board, uci, parsePlacement(board.fen()));
          board.push(uci);
        }
      }
      answer = { id: ask.id, start, played, position: position(board) };
    } finally {
      board.delete();
    }
  } catch (err) {
    answer = { id: ask.id, error: err instanceof Error ? err.message : String(err) };
  }
  self.postMessage(answer);
};
