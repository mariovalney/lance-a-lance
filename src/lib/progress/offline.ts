import type { GameStartInput } from "@shared/types";
import { START_RATING } from "@shared/scoring";
import { endOf, replay } from "@shared/games";
import type { Game, ProgressState } from "@/lib/progress/types";

/**
 * Games with no connection. The engine runs in the browser, so a game against
 * the computer needs nothing from the server; one started while it cannot be
 * reached is played on this device only, never saved and never rated.
 */

/** What the progress reads as while the server cannot be reached: nothing of the account's. */
export const OFFLINE_PROGRESS: ProgressState = {
  xp: 0,
  streak: { current: 0, best: 0, lastDay: null },
  lessons: {},
  records: {},
  puzzles: { rating: START_RATING, played: 0, solved: 0, streak: 0, bestStreak: 0, recent: [] },
  games: { rating: START_RATING, played: 0, wins: 0, draws: 0, losses: 0, current: null },
};

export function startOfflineGame(input: GameStartInput): Game {
  return {
    // Only told apart from the other games on this screen; never sent anywhere.
    id: `offline-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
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
    offline: true,
  };
}

/** Ends a game played with no connection the way the server ends a saved one: the board first, then a resignation. */
export function finishOfflineGame(game: Game, moves: string[], resigned: boolean): Game {
  const end = endOf(replay(moves)!, game.player) ?? (resigned ? { outcome: "loss" as const, reason: "resigned" as const } : null);
  if (!end) throw new Error("the game is not over");
  return { ...game, moves, outcome: end.outcome, reason: end.reason, finishedAt: new Date().toISOString() };
}
