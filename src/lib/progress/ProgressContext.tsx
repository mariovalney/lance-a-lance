import { useCallback, useEffect, useMemo, useRef, useState, type FC, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { ApiError, ApiOffline } from "@/lib/auth/api";
import { progressApi } from "@/lib/progress/api";
import { ProgressContext, type ProgressContextValue } from "@/lib/progress/context";
import type { Game, ProgressState } from "@/lib/progress/types";
import {
  OFFLINE_PROGRESS,
  finishLocalGame,
  forgetLocalGame,
  isLocalGame,
  isLocalId,
  startLocalGame,
  storeLocalGame,
  storeLocalReview,
  storedLocalGame,
  storedLocalReview,
  withLocalGame,
} from "@/lib/progress/local";
import { continues } from "@shared/games";

/**
 * The signed-in person's progress, as the server keeps it. The app reports what
 * happened and shows the numbers the server answers with; nothing is kept in
 * the browser. This part loads it; `ProgressStore` holds it once it is here.
 * When the server cannot be reached, `offline` shows instead, with no progress.
 */
export const ProgressProvider: FC<{ children: ReactNode; offline: ReactNode }> = ({ children, offline }) => {
  const [loaded, setLoaded] = useState<ProgressState | null>(null);
  const [unreachable, setUnreachable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    progressApi
      .load()
      .then(({ progress }) => !cancelled && setLoaded(progress))
      .catch((error) => {
        if (cancelled) return;
        if (error instanceof ApiOffline) setUnreachable(true);
        else throw error;
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (unreachable) return <OfflineProgress>{offline}</OfflineProgress>;
  if (!loaded) {
    return (
      <div className="grid h-full place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Carregando" />
      </div>
    );
  }
  return <ProgressStore initial={loaded}>{children}</ProgressStore>;
};

/**
 * No server to reach: nothing of the account's to show, and games against the
 * computer played on this device only.
 */
export const OfflineProgress: FC<{ children: ReactNode }> = ({ children }) => (
  <ProgressStore initial={OFFLINE_PROGRESS} offline>
    {children}
  </ProgressStore>
);

const ProgressStore: FC<{ initial: ProgressState; offline?: boolean; children: ReactNode }> = ({ initial, offline = false, children }) => {
  const [state, setState] = useState(() => withLocalGame(initial));
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);
  // Moves are saved one request at a time, in order.
  const moveChain = useRef<Promise<unknown>>(Promise.resolve());
  // The game still open on this device (with no connection, or set up on the board): nothing about
  // it goes to the server. Every answer from the server goes through `withLocalGame`, so it stays the open game.
  const localGame = useRef<Game | null>(storedLocalGame());

  const recordRun = useCallback<ProgressContextValue["recordRun"]>(async (run) => {
    const answer = await progressApi.recordRun({
      lessonId: run.lessonId,
      points: run.points,
      maxPoints: run.maxPoints,
      mistakes: run.mistakes,
      records: (run.records ?? []).map((r) => ({ key: r.key, value: r.value })),
    });
    setState(withLocalGame(answer.progress));
    return answer.run;
  }, []);

  const recordPuzzle = useCallback<ProgressContextValue["recordPuzzle"]>(async (puzzleId, status) => {
    const answer = await progressApi.recordPuzzle(puzzleId, status);
    setState(withLocalGame(answer.progress));
    return answer.attempt;
  }, []);

  const startGame = useCallback<ProgressContextValue["games"]["start"]>(
    async ({ setup, ...input }) => {
      if (!offline && !setup) {
        try {
          const answer = await progressApi.startGame(input);
          setState(withLocalGame(answer.progress));
          return answer.game;
        } catch (error) {
          // With no connection the game is played here instead; a study needs the game it comes from.
          if (!(error instanceof ApiOffline) || input.from) throw error;
        }
      }
      const game = startLocalGame(input, setup);
      localGame.current = game;
      storeLocalGame(game);
      setState((s) => ({ ...s, games: { ...s.games, current: game } }));
      return game;
    },
    [offline],
  );

  const saveMoves = useCallback<ProgressContextValue["games"]["saveMoves"]>((id, moves, undos) => {
    const local = localGame.current;
    if (local?.id === id) {
      localGame.current = { ...local, moves };
      storeLocalGame(localGame.current);
    } else {
      // A failed save is caught by the next one, which carries every move.
      moveChain.current = moveChain.current.then(() => progressApi.saveMoves(id, moves, undos)).catch(() => undefined);
    }
    // The read model's open game follows, so leaving the screen and coming
    // back resumes from the last move, not from when the progress loaded.
    setState((s) => (s.games.current?.id === id ? { ...s, games: { ...s.games, current: { ...s.games.current, moves } } } : s));
  }, []);

  const finishGame = useCallback<ProgressContextValue["games"]["finish"]>(async (id, moves, resigned, undos) => {
    const local = localGame.current;
    if (local?.id === id) {
      localGame.current = null;
      forgetLocalGame();
      setState((s) => (s.games.current?.id === id ? { ...s, games: { ...s.games, current: null } } : s));
      const done = finishLocalGame(local, moves, resigned);
      // Kept for its review: the last one only.
      storeLocalReview(done);
      return done;
    }
    await moveChain.current;
    const answer = await progressApi.finishGame(id, moves, resigned, undos);
    setState(withLocalGame(answer.progress));
    return answer.game;
  }, []);

  const callOffGame = useCallback<ProgressContextValue["games"]["callOff"]>(async (id) => {
    if (localGame.current?.id === id) {
      localGame.current = null;
      forgetLocalGame();
      setState((s) => (s.games.current?.id === id ? { ...s, games: { ...s.games, current: null } } : s));
      return;
    }
    await moveChain.current;
    setState(withLocalGame((await progressApi.callOffGame(id)).progress));
  }, []);

  const currentGame = useCallback<ProgressContextValue["games"]["current"]>(async () => {
    const known = latest.current.games.current;
    // A game played on this device is its alone.
    if (known && isLocalGame(known)) return known;
    if (offline) return null;
    const open = await progressApi.currentGame();
    if (known && known.id !== open?.id) {
      // Ended or called off elsewhere: the rating and the counts moved too.
      setState(withLocalGame((await progressApi.load()).progress));
    } else if (open && !(known && continues(open.moves, known.moves))) {
      setState((s) => ({ ...s, games: { ...s.games, current: open } }));
    }
    return open;
  }, [offline]);

  const reset = useCallback(async () => {
    setState(withLocalGame((await progressApi.reset()).progress));
  }, []);

  const importBackup = useCallback(async (file: unknown) => {
    setState(withLocalGame((await progressApi.importBackup(file)).progress));
  }, []);

  // A local game's review reads the one kept on the device; an older local id is gone, like a game the server does not know.
  const gameById = useCallback<ProgressContextValue["games"]["get"]>(async (id) => {
    if (!isLocalId(id)) return progressApi.gameById(id);
    const game = storedLocalReview();
    if (game?.id === id) return game;
    throw new ApiError("not_found");
  }, []);

  const saveAnalysis = useCallback<ProgressContextValue["games"]["saveAnalysis"]>(async (id, analysis) => {
    if (!isLocalId(id)) return progressApi.saveAnalysis(id, analysis);
    const game = storedLocalReview();
    if (game?.id !== id) throw new ApiError("not_found");
    const saved = { ...game, analysis };
    storeLocalReview(saved);
    return saved;
  }, []);

  const games = useMemo<ProgressContextValue["games"]>(
    () => ({
      start: startGame,
      saveMoves,
      finish: finishGame,
      callOff: callOffGame,
      current: currentGame,
      page: progressApi.gamePage,
      get: gameById,
      saveAnalysis,
    }),
    [startGame, saveMoves, finishGame, callOffGame, currentGame, gameById, saveAnalysis],
  );

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      offline,
      recordRun,
      recordPuzzle,
      loadPuzzlePage: progressApi.puzzlePage,
      games,
      reset,
      exportBackup: progressApi.exportBackup,
      importBackup,
    }),
    [state, offline, recordRun, recordPuzzle, games, reset, importBackup],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};
