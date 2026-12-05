import { useCallback, useEffect, useRef, useState, type FC } from "react";
import { ArrowLeft, Loader2, RotateCcw } from "lucide-react";
import { Board } from "@/components/board/Board";
import { Button } from "@/components/ui/button";
import type { BoardSpec } from "@/content/types";
import type { Square } from "@/lib/chess/squares";
import { atLeast, MIN_THINK_MS } from "@/lib/engine/pace";
import { FriendlyEngine, FriendlySearcher } from "@/lib/friendly/engine";
import { friendlyLevel } from "@/lib/friendly/levels";
import type { FriendlyOutcome } from "@/lib/friendly/outcome";
import type { FriendlyMove } from "@/lib/friendly/protocol";
import type { FriendlyVariant } from "@/lib/friendly/variants";
import { getSettings } from "@/lib/settings";
import { moveSound, playSound } from "@/lib/sound";

declare global {
  interface Window {
    /** Test hook: play a human move by UCI. Returns whether it was accepted. */
    __friendlyMove?: (uci: string) => boolean;
  }
}

type Phase = "loading" | "playing" | "thinking" | "over" | "error";

/** The result's sound waits for the last move's own, as in a game, where the result comes back from the server. */
const END_SOUND_DELAY_MS = 250;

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
  const engineRef = useRef<FriendlyEngine | null>(null);
  const endSound = useRef<number | undefined>(undefined);
  const [phase, setPhase] = useState<Phase>("loading");
  const [fen, setFen] = useState<string | null>(null);
  const [turn, setTurn] = useState<"white" | "black">("white");
  const [ply, setPly] = useState(0);
  const [lastMove, setLastMove] = useState<[Square, Square] | null>(null);
  const [selected, setSelected] = useState<Square | null>(null);
  const [dots, setDots] = useState<Square[]>([]);
  const [checks, setChecks] = useState<{ white: number; black: number } | null>(null);
  const [outcome, setOutcome] = useState<FriendlyOutcome | null>(null);

  const sync = useCallback((eng: FriendlyEngine) => {
    setFen(eng.fen);
    setTurn(eng.turn);
    setPly(eng.ply);
    setLastMove(eng.lastMove as [Square, Square] | null);
    setChecks(eng.checksGiven);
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
        if (engineRef.current !== eng) return;
        playSound(moveSound(eng.play(answer)));
        sync(eng);
        if (eng.over) ended(eng);
        else setPhase("playing");
      } catch {
        if (engineRef.current === eng) setPhase("error");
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
      if (eng.over) ended(eng);
      else void reply(eng);
    },
    [sync, ended, reply],
  );

  useEffect(() => {
    let alive = true;
    FriendlyEngine.create(variant, level, searcher())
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
  }, [variant, level, searcher, sync]);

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

  const onSquareTap = useCallback(
    (sq: Square) => {
      const eng = engineRef.current;
      if (!eng || phase !== "playing" || !eng.isHumanTurn) return;
      if (selected && dots.includes(sq)) {
        const move = eng.tryHumanMove(selected, sq);
        if (move) moved(eng, move);
        return;
      }
      if (eng.colorAt(sq) === "w") {
        setSelected(sq);
        setDots(eng.targetsFrom(sq) as Square[]);
      } else {
        setSelected(null);
        setDots([]);
      }
    },
    [phase, selected, dots, moved],
  );

  const onDrop = useCallback(
    (from: Square, to: Square): boolean => {
      const eng = engineRef.current;
      if (!eng || phase !== "playing") return false;
      const move = eng.tryHumanMove(from, to);
      if (!move) return false;
      moved(eng, move);
      return true;
    },
    [phase, moved],
  );

  // Reads the engine live, so it stays correct without being rebuilt each turn.
  const canDrag = useCallback((sq: Square) => {
    const eng = engineRef.current;
    return Boolean(eng?.isHumanTurn && eng.colorAt(sq) === "w");
  }, []);

  const status =
    phase === "loading"
      ? "Preparando o tabuleiro"
      : phase === "error"
        ? "Não foi possível carregar"
        : phase === "thinking"
          ? "Pensando..."
          : phase === "over"
            ? outcome?.humanWon
              ? "Você venceu"
              : outcome?.winner === "draw"
                ? "Empate"
                : "Você perdeu"
            : turn === "white"
              ? "Sua vez"
              : "Vez do computador";

  const result = outcome ? (outcome.winner === "draw" ? "draw" : outcome.humanWon ? "you" : "computer") : null;
  const spec: BoardSpec = { fen: fen ?? undefined, orientation: "white", lastMove: lastMove ?? undefined };

  return (
    <div
      className="flex h-full flex-col bg-background"
      data-friendly={JSON.stringify({
        variant: variant.id,
        level: level.id,
        phase,
        turn,
        ply,
        over: phase === "over",
        result,
        checks,
      })}
    >
      <header className="mx-auto flex w-full max-w-[30rem] items-center gap-1.5 px-2 pt-2">
        <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 rounded-full" onClick={onExit} aria-label="Voltar aos modos">
          <ArrowLeft className="!h-5 !w-5" />
        </Button>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-lg font-bold leading-tight">{variant.name}</span>
          <span className="text-xs text-muted-foreground">{status}</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 shrink-0 rounded-full"
          onClick={onRestart}
          disabled={phase === "loading"}
          aria-label="Novo jogo"
        >
          <RotateCcw className="!h-5 !w-5" />
        </Button>
      </header>

      <div className="mx-auto flex w-full max-w-[30rem] flex-1 flex-col gap-3 px-4 pb-8 pt-2">
        <p className="text-sm text-muted-foreground">{variant.goal}</p>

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

        {phase === "loading" && (
          <div className="grid flex-1 place-items-center text-muted-foreground">
            <Loader2 className="h-7 w-7 animate-spin" aria-label="Carregando" />
          </div>
        )}

        {phase === "error" && (
          <div className="grid flex-1 place-items-center px-6 text-center text-sm text-muted-foreground">
            Não foi possível carregar o motor do amistoso. Verifique a conexão e tente de novo.
          </div>
        )}

        {fen && phase !== "loading" && phase !== "error" && (
          <Board
            spec={spec}
            ariaLabel={`Amistoso: ${variant.name}`}
            interaction={{ selected, dots, lastMove, canDrag, onDrop }}
            onSquareTap={onSquareTap}
          />
        )}

        {phase === "over" && outcome && (
          <div className="rounded-2xl border bg-card p-5 text-center" data-friendly-result={result}>
            <p className="font-display text-xl font-bold">
              {outcome.humanWon ? "Você venceu" : outcome.winner === "draw" ? "Empate" : "Você perdeu"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{outcome.reason}</p>
            <div className="mt-4 flex flex-col gap-2">
              <Button onClick={onRestart}>Jogar de novo</Button>
              <Button variant="outline" onClick={onExit}>
                Voltar aos modos
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
