import { useCallback, useEffect, useRef, useState, type FC } from "react";
import { Flag, Loader2 } from "lucide-react";
import { Board } from "@/components/board/Board";
import { GameHeader, MoveList } from "@/components/game/parts";
import { TITLE } from "@/components/game/text";
import { FeedbackBar } from "@/components/lesson/FeedbackBar";
import { DEFAULT_ILLEGAL } from "@/components/lesson/steps/moveText";
import type { BoardSpec } from "@/content/types";
import type { Square } from "@/lib/chess/squares";
import { atLeast, MIN_THINK_MS } from "@/lib/engine/pace";
import { FriendlyEngine, FriendlySearcher, startingFen } from "@/lib/friendly/engine";
import { friendlyLevel } from "@/lib/friendly/levels";
import { countChecks, type FriendlyOutcome } from "@/lib/friendly/outcome";
import type { FriendlyMove } from "@/lib/friendly/protocol";
import type { FriendlyVariant } from "@/lib/friendly/variants";
import type { GameOutcome } from "@/lib/progress/types";
import { getSettings } from "@/lib/settings";
import { moveSound, playSound } from "@/lib/sound";
import { materialFor } from "@shared/material";

declare global {
  interface Window {
    /** Test hook: play a human move by UCI. Returns whether it was accepted. */
    __friendlyMove?: (uci: string) => boolean;
  }
}

type Phase = "loading" | "playing" | "thinking" | "over" | "error";

/** The result's sound waits for the last move's own, as in a game, where the result comes back from the server. */
const END_SOUND_DELAY_MS = 250;

/** The result as `data-friendly` names it. */
const RESULT: Record<GameOutcome, string> = { win: "you", draw: "draw", loss: "computer" };

/** The worker, made by the first game and closed with the screen, so "Jogar de novo" starts at once. */
function useSearcher(): () => FriendlySearcher {
  const ref = useRef<FriendlySearcher | null>(null);
  useEffect(
    () => () => {
      ref.current?.dispose();
      ref.current = null;
    },
    [],
  );
  return useCallback(() => {
    if (ref.current?.broken) {
      ref.current.dispose();
      ref.current = null;
    }
    return (ref.current ??= new FriendlySearcher());
  }, []);
}

/** Each game is its own instance (remounted on restart), so its state starts fresh. */
export const FriendlyGame: FC<{ variant: FriendlyVariant; onExit: () => void }> = ({ variant, onExit }) => {
  const [nonce, setNonce] = useState(0);
  const searcher = useSearcher();
  return (
    <GameInstance
      key={`${variant.id}:${nonce}`}
      variant={variant}
      searcher={searcher}
      onExit={onExit}
      onRestart={() => setNonce((n) => n + 1)}
    />
  );
};

const GameInstance: FC<{
  variant: FriendlyVariant;
  searcher: () => FriendlySearcher;
  onExit: () => void;
  onRestart: () => void;
}> = ({ variant, searcher, onExit, onRestart }) => {
  // Read once: a level picked on the modes screen counts from the next game.
  const [level] = useState(() => friendlyLevel(getSettings().friendlyLevel));
  // Known before the worker answers, so the board is there while it loads.
  const [start] = useState(() => startingFen(variant));
  const engineRef = useRef<FriendlyEngine | null>(null);
  const endSound = useRef<number | undefined>(undefined);
  const [phase, setPhase] = useState<Phase>("loading");
  const [fen, setFen] = useState(start);
  const [sans, setSans] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<[Square, Square] | null>(null);
  const [selected, setSelected] = useState<Square | null>(null);
  const [dots, setDots] = useState<Square[]>([]);
  const [illegal, setIllegal] = useState(false);
  const [outcome, setOutcome] = useState<FriendlyOutcome | null>(null);

  const sync = useCallback((eng: FriendlyEngine) => {
    setFen(eng.fen);
    setSans([...eng.sans]);
    setLastMove(eng.lastMove as [Square, Square] | null);
  }, []);

  const select = useCallback((sq: Square | null) => {
    setSelected(sq);
    setDots(sq && engineRef.current ? (engineRef.current.targetsFrom(sq) as Square[]) : []);
  }, []);

  useEffect(() => () => window.clearTimeout(endSound.current), []);

  const ended = useCallback((eng: FriendlyEngine) => {
    const result = eng.outcome();
    setOutcome(result);
    setPhase("over");
    if (!result || result.winner === "draw") return;
    const sound = result.humanWon ? "correct" : "wrong";
    endSound.current = window.setTimeout(() => playSound(sound), END_SOUND_DELAY_MS);
  }, []);

  const reply = useCallback(
    async (eng: FriendlyEngine) => {
      setPhase("thinking");
      try {
        const answer = await atLeast(MIN_THINK_MS, eng.reply());
        // A new game took its place, or the player gave up while it thought.
        if (engineRef.current !== eng || eng.over) return;
        playSound(moveSound(eng.play(answer)));
        sync(eng);
        if (eng.over) ended(eng);
        else setPhase("playing");
      } catch {
        if (engineRef.current === eng && !eng.over) setPhase("error");
      }
    },
    [sync, ended],
  );

  /** The player's move is already on the engine: show it, then the computer answers. */
  const moved = useCallback(
    (eng: FriendlyEngine, move: FriendlyMove) => {
      playSound(moveSound(move));
      sync(eng);
      setSelected(null);
      setDots([]);
      setIllegal(false);
      if (eng.over) ended(eng);
      else void reply(eng);
    },
    [sync, ended, reply],
  );

  const resign = useCallback(() => {
    const eng = engineRef.current;
    if (!eng || eng.over) return;
    eng.resign();
    setSelected(null);
    setDots([]);
    setIllegal(false);
    ended(eng);
  }, [ended]);

  useEffect(() => {
    let alive = true;
    FriendlyEngine.create(variant, level, searcher(), start)
      .then((eng) => {
        if (!alive) return;
        engineRef.current = eng;
        sync(eng);
        setPhase("playing");
      })
      .catch(() => {
        if (alive) setPhase("error");
      });
    return () => {
      alive = false;
      engineRef.current = null;
    };
  }, [variant, level, start, searcher, sync]);

  useEffect(() => {
    window.__friendlyMove = (uci: string) => {
      const eng = engineRef.current;
      const move = eng?.tryHumanMove(uci.slice(0, 2), uci.slice(2, 4));
      if (!eng || !move) return false;
      moved(eng, move);
      return true;
    };
    return () => {
      delete window.__friendlyMove;
    };
  }, [moved]);

  // As on the game's board: a tap on a legal square plays, on another of your
  // pieces picks it instead, anywhere else is refused. Legal squares first, since
  // a Chess960 castle is the king taking its own rook.
  const onSquareTap = useCallback(
    (sq: Square) => {
      const eng = engineRef.current;
      if (!eng || phase !== "playing" || !eng.isHumanTurn) return;
      if (selected && dots.includes(sq)) {
        const move = eng.tryHumanMove(selected, sq);
        if (move) moved(eng, move);
      } else if (sq === selected) {
        select(null);
      } else if (eng.colorAt(sq) === "w") {
        select(sq);
      } else if (selected) {
        select(null);
        setIllegal(true);
      }
    },
    [phase, selected, dots, moved, select],
  );

  const onDrop = useCallback(
    (from: Square, to: Square): boolean => {
      const eng = engineRef.current;
      if (!eng || phase !== "playing") return false;
      if (from === to) {
        select(from);
        return false;
      }
      const move = eng.tryHumanMove(from, to);
      if (!move) {
        select(null);
        setIllegal(true);
        return false;
      }
      moved(eng, move);
      return true;
    },
    [phase, moved, select],
  );

  // Reads the engine live, so it stays correct without being rebuilt each turn.
  const canDrag = useCallback((sq: Square) => {
    const eng = engineRef.current;
    return Boolean(eng?.isHumanTurn && eng.colorAt(sq) === "w");
  }, []);

  const verdict: GameOutcome | null = outcome ? (outcome.winner === "draw" ? "draw" : outcome.humanWon ? "win" : "loss") : null;
  const checks = variant.id === "3check" ? countChecks(fen) : null;
  const spec: BoardSpec = { fen, orientation: "white", lastMove: lastMove ?? undefined };

  let footer;
  if (phase === "loading") {
    footer = (
      <FeedbackBar
        tone="neutral"
        extra={
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Carregando o computador
          </span>
        }
      />
    );
  } else if (phase === "error") {
    footer = <FeedbackBar tone="wrong" title="O computador não carregou." message="Confira a conexão." actionLabel="Tentar de novo" onAction={onRestart} />;
  } else if (phase === "over" && outcome && verdict) {
    footer = (
      <div data-friendly-result={RESULT[verdict]}>
        <FeedbackBar
          tone={verdict === "win" ? "correct" : verdict === "draw" ? "partial" : "wrong"}
          title={TITLE[verdict]}
          message={outcome.reason}
          actionLabel="Jogar de novo"
          onAction={onRestart}
          autoAdvance={false}
        />
      </div>
    );
  } else {
    footer = (
      <FeedbackBar
        tone={illegal ? "wrong" : "neutral"}
        message={illegal ? DEFAULT_ILLEGAL : phase === "thinking" ? "O computador está pensando." : variant.goal}
        onDismiss={() => setIllegal(false)}
        extra={
          <button
            type="button"
            onClick={resign}
            className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            <Flag className="h-4 w-4" aria-hidden /> Abandonar
          </button>
        }
      />
    );
  }

  return (
    <div
      className="flex h-full flex-col bg-background"
      data-friendly={JSON.stringify({
        variant: variant.id,
        level: level.id,
        phase,
        turn: fen.split(" ")[1] === "b" ? "black" : "white",
        ply: sans.length,
        over: phase === "over",
        result: verdict && RESULT[verdict],
        checks,
      })}
    >
      <GameHeader
        onBack={onExit}
        backLabel="Voltar aos modos"
        title={variant.name}
        subtitle={`Nível ${level.name.toLowerCase()}`}
        material={materialFor(fen, "w")}
        rating={false}
      />

      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto flex min-h-0 w-full max-w-[30rem] flex-1 flex-col gap-4 px-4 pb-4 pt-3">
          <Board
            spec={spec}
            ariaLabel={`Amistoso: ${variant.name}`}
            interaction={{ selected, dots, lastMove, canDrag, onDragStart: select, onDrop }}
            onSquareTap={onSquareTap}
            balanceCoords
          />
          {checks && (
            <div className="flex items-center justify-center gap-6 text-sm" data-friendly-checks>
              <span>
                Você <strong className="tabular">{checks.white}</strong>/3
              </span>
              <span className="text-muted-foreground">xeques</span>
              <span>
                Computador <strong className="tabular">{checks.black}</strong>/3
              </span>
            </div>
          )}
          <MoveList sans={sans} current={sans.length} />
        </div>
      </main>

      {footer}
    </div>
  );
};
