import { useCallback, useEffect, useMemo, useRef, useState, type FC, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { ApiOffline } from "@/lib/auth/api";
import { progressApi } from "@/lib/progress/api";
import { ProgressContext, type ProgressContextValue } from "@/lib/progress/context";
import type { Game, ProgressState } from "@/lib/progress/types";
import { OFFLINE_PROGRESS, finishOfflineGame, forgetOfflineGame, startOfflineGame, storeOfflineGame, storedOfflineGame, withOfflineGame } from "@/lib/progress/offline";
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
  const [state, setState] = useState(() => withOfflineGame(initial));
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);
  // Moves are saved one request at a time, in order.
  const moveChain = useRef<Promise<unknown>>(Promise.resolve());
  // The game played with no connection still open on this device: nothing about it goes to the server.
  // Every answer from the server goes through `withOfflineGame`, so it stays the open game.
  const offlineGame = useRef<Game | null>(storedOfflineGame());

  const recordRun = useCallback<ProgressContextValue["recordRun"]>(async (run) => {
    const answer = await progressApi.recordRun({
      lessonId: run.lessonId,
      points: run.points,
      maxPoints: run.maxPoints,
      mistakes: run.mistakes,
      records: (run.records ?? []).map((r) => ({ key: r.key, value: r.value })),
    });
    setState(withOfflineGame(answer.progress));
    return answer.run;
  }, []);

  const recordPuzzle = useCallback<ProgressContextValue["recordPuzzle"]>(async (puzzleId, status) => {
    const answer = await progressApi.recordPuzzle(puzzleId, status);
    setState(withOfflineGame(answer.progress));
    return answer.attempt;
  }, []);

  const startGame = useCallback<ProgressContextValue["games"]["start"]>(
    async (input) => {
      if (!offline) {
        try {
          const answer = await progressApi.startGame(input);
          setState(withOfflineGame(answer.progress));
          return answer.game;
        } catch (error) {
          // With no connection the game is played here instead; a study needs the game it comes from.
          if (!(error instanceof ApiOffline) || input.from) throw error;
        }
      }
      const game = startOfflineGame(input);
      offlineGame.current = game;
      storeOfflineGame(game);
      setState((s) => ({ ...s, games: { ...s.games, current: game } }));
      return game;
    },
    [offline],
  );

  const saveMoves = useCallback<ProgressContextValue["games"]["saveMoves"]>((id, moves, undos) => {
    const local = offlineGame.current;
    if (local?.id === id) {
      offlineGame.current = { ...local, moves };
      storeOfflineGame(offlineGame.current);
    } else {
      // A failed save is caught by the next one, which carries every move.
      moveChain.current = moveChain.current.then(() => progressApi.saveMoves(id, moves, undos)).catch(() => undefined);
    }
    // The read model's open game follows, so leaving the screen and coming
    // back resumes from the last move, not from when the progress loaded.
    setState((s) => (s.games.current?.id === id ? { ...s, games: { ...s.games, current: { ...s.games.current, moves } } } : s));
  }, []);

  const finishGame = useCallback<ProgressContextValue["games"]["finish"]>(async (id, moves, resigned, undos) => {
    const local = offlineGame.current;
    if (local?.id === id) {
      offlineGame.current = null;
      forgetOfflineGame();
      setState((s) => (s.games.current?.id === id ? { ...s, games: { ...s.games, current: null } } : s));
      return finishOfflineGame(local, moves, resigned);
    }
    await moveChain.current;
    const answer = await progressApi.finishGame(id, moves, resigned, undos);
    setState(withOfflineGame(answer.progress));
    return answer.game;
  }, []);

  const callOffGame = useCallback<ProgressContextValue["games"]["callOff"]>(async (id) => {
    if (offlineGame.current?.id === id) {
      offlineGame.current = null;
      forgetOfflineGame();
      setState((s) => (s.games.current?.id === id ? { ...s, games: { ...s.games, current: null } } : s));
      return;
    }
    await moveChain.current;
    setState(withOfflineGame((await progressApi.callOffGame(id)).progress));
  }, []);

  const currentGame = useCallback<ProgressContextValue["games"]["current"]>(async () => {
    const known = latest.current.games.current;
    // A game played with no connection is this device's alone.
    if (known?.offline) return known;
    if (offline) return null;
    const open = await progressApi.currentGame();
    if (known && known.id !== open?.id) {
      // Ended or called off elsewhere: the rating and the counts moved too.
      setState(withOfflineGame((await progressApi.load()).progress));
    } else if (open && !(known && continues(open.moves, known.moves))) {
      setState((s) => ({ ...s, games: { ...s.games, current: open } }));
    }
    return open;
  }, [offline]);

  const reset = useCallback(async () => {
    setState(withOfflineGame((await progressApi.reset()).progress));
  }, []);

  const importBackup = useCallback(async (file: unknown) => {
    setState(withOfflineGame((await progressApi.importBackup(file)).progress));
  }, []);

  const games = useMemo<ProgressContextValue["games"]>(
    () => ({
      start: startGame,
      saveMoves,
      finish: finishGame,
      callOff: callOffGame,
      current: currentGame,
      page: progressApi.gamePage,
      get: progressApi.gameById,
      saveAnalysis: progressApi.saveAnalysis,
    }),
    [startGame, saveMoves, finishGame, callOffGame, currentGame],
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
