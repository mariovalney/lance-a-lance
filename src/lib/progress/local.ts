import type { GameStartInput } from "@shared/types";
import { START_RATING } from "@shared/scoring";
import { endOf, replay } from "@shared/games";
import type { Game, ProgressState } from "@/lib/progress/types";

/**
 * Games that live on this device only. The engine runs in the browser, so a
 * game against the computer needs nothing from the server: one started while
 * it cannot be reached (`offline`), and one from a position set up on the
 * board (`setup`), are played here and never rated. The open one is kept on
 * the device, so closing the app does not lose it, and so is the last one
 * finished, with its analysis, for the review; nothing else is.
 */

// The name predates games set up on the board; kept so a game stored then still resumes.
const KEY = "lance-a-lance:offline-game:v1";
const REVIEW_KEY = "lance-a-lance:local-review:v1";

/** What the progress reads as while the server cannot be reached: nothing of the account's. */
export const OFFLINE_PROGRESS: ProgressState = {
  xp: 0,
  streak: { current: 0, best: 0, lastDay: null },
  lessons: {},
  records: {},
  puzzles: { rating: START_RATING, played: 0, solved: 0, streak: 0, bestStreak: 0, recent: [] },
  games: { rating: START_RATING, played: 0, wins: 0, draws: 0, losses: 0, current: null },
};

export const isLocalGame = (game: Game | null | undefined): boolean => Boolean(game && (game.offline || game.setup));

/** A local game's id, before the game itself is at hand ("offline-" before games could be set up). */
export const isLocalId = (id: string): boolean => /^(local|offline)-/.test(id);

/** A game for this device: from `setup` when given, else with no connection. */
export function startLocalGame(input: GameStartInput, setup?: string): Game {
  return {
    // Only told apart from the other games on this screen; never sent anywhere.
    id: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
    level: input.level,
    player: input.player,
    assisted: input.assisted,
    moves: [],
    study: null,
    outcome: null,
    reason: null,
    ratingDelta: null,
    ratingAfter: null,
    xp: 0,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    analysis: null,
    undos: 0,
    ...(setup ? { setup } : { offline: true as const }),
  };
}

function read(key: string): Game | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Game) : null;
  } catch {
    // Unreadable: dropped.
    write(key, null);
    return null;
  }
}

function write(key: string, game: Game | null): void {
  try {
    if (game) localStorage.setItem(key, JSON.stringify(game));
    else localStorage.removeItem(key);
  } catch {
    /* kept in memory only, or nothing kept */
  }
}

/** Whether a game read back from the device is one of these, and its moves still replay. */
const readable = (game: Game | null): game is Game =>
  Boolean(game && isLocalGame(game) && typeof game.id === "string" && Array.isArray(game.moves) && (game.setup === undefined || typeof game.setup === "string"));

/** The game still open on this device, if any. */
export function storedLocalGame(): Game | null {
  const game = read(KEY);
  const chess = readable(game) ? replay(game.moves, game.setup) : null;
  if (game && chess && !endOf(chess, game.player)) return game;
  if (game) forgetLocalGame();
  return null;
}

export const storeLocalGame = (game: Game): void => write(KEY, game);

export const forgetLocalGame = (): void => write(KEY, null);

/** The last game played on this device that has ended, kept with its analysis for the review. */
export function storedLocalReview(): Game | null {
  const game = read(REVIEW_KEY);
  if (readable(game) && game.outcome && game.reason && replay(game.moves, game.setup)) return game;
  if (game) forgetLocalReview();
  return null;
}

export const storeLocalReview = (game: Game): void => write(REVIEW_KEY, game);

export const forgetLocalReview = (): void => write(REVIEW_KEY, null);

/**
 * The progress with the device's open game as its open game, whatever the
 * server says: it can only end here, and the server's shows once it does.
 */
export function withLocalGame(progress: ProgressState): ProgressState {
  const game = storedLocalGame();
  return game ? { ...progress, games: { ...progress.games, current: game } } : progress;
}

/** Ends a game played on this device the way the server ends a saved one: the board first, then a resignation. */
export function finishLocalGame(game: Game, moves: string[], resigned: boolean): Game {
  const end = endOf(replay(moves, game.setup)!, game.player) ?? (resigned ? { outcome: "loss" as const, reason: "resigned" as const } : null);
  if (!end) throw new Error("the game is not over");
  return { ...game, moves, outcome: end.outcome, reason: end.reason, finishedAt: new Date().toISOString() };
}
