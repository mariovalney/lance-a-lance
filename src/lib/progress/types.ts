/**
 * Progress as the app sees it. The shapes the server answers with live in
 * `shared/types.ts`; this file adds what only the app needs: the result of a
 * lesson run before it is reported.
 */
export type {
  GameEndReason,
  GameKind,
  GameOutcome,
  GameStats,
  LessonStats,
  Page,
  PuzzleAttempt,
  PuzzleStats,
  PuzzleStatus,
  Stars,
  Streak,
} from "@shared/types";
import type { Game as SavedGame, ProgressView } from "@shared/types";

/**
 * A game as the server keeps it, or one that lives on this device only, is
 * never saved and never rated: one played with no connection (`offline`), or
 * one from a position set up on the board (`setup`, its FEN, where the moves
 * start).
 */
export type Game = SavedGame & { offline?: true; setup?: string };

/** Everything the app shows about the signed-in person's progress. */
export type ProgressState = Omit<ProgressView, "games"> & {
  games: Omit<ProgressView["games"], "current"> & { current: Game | null };
};

export interface RecordEntry {
  key: string;
  value: number;
  label: string;
}

/** Outcome of one lesson run, produced by the lesson player. */
export interface LessonRunResult {
  lessonId: string;
  points: number;
  maxPoints: number;
  exercises: number;
  firstTry: number;
  mistakes: string[];
  records?: RecordEntry[];
}
