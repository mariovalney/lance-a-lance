import { useCallback, useEffect, useRef, useState, type FC } from "react";
import { ArrowLeft, Loader2, RotateCcw } from "lucide-react";
import { Board } from "@/components/board/Board";
import { Button } from "@/components/ui/button";
import type { BoardSpec } from "@/content/types";
import type { Square } from "@/lib/chess/squares";
// Type only: the engine (with ffish's wasm) is pulled on demand in the effect below.
import type { FriendlyEngine } from "@/lib/friendly/engine";
import type { FriendlyOutcome } from "@/lib/friendly/outcome";
import type { FriendlyVariant } from "@/lib/friendly/variants";

declare global {
  interface Window {
    /** Test hook: play a human move by UCI. Returns whether it was accepted. */
    __friendlyMove?: (uci: string) => boolean;
  }
}

type Phase = "loading" | "playing" | "thinking" | "over" | "error";

/** Each game is its own instance (remounted on restart), so its state starts fresh. */
export const FriendlyGame: FC<{ variant: FriendlyVariant; onExit: () => void }> = ({ variant, onExit }) => {
  const [nonce, setNonce] = useState(0);
  return <GameInstance key={nonce} variant={variant} onExit={onExit} onRestart={() => setNonce((n) => n + 1)} />;
};

const GameInstance: FC<{ variant: FriendlyVariant; onExit: () => void; onRestart: () => void }> = ({ variant, onExit, onRestart }) => {
  const engineRef = useRef<FriendlyEngine | null>(null);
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

  const afterMove = useCallback(async () => {
    const eng = engineRef.current;
    if (!eng) return;
    sync(eng);
    setSelected(null);
    setDots([]);
    if (eng.over) {
      setOutcome(eng.outcome());
      setPhase("over");
      return;
    }
    setPhase("thinking");
    await eng.computerMove();
    if (engineRef.current !== eng) return;
    sync(eng);
    if (eng.over) {
      setOutcome(eng.outcome());
      setPhase("over");
    } else {
      setPhase("playing");
    }
  }, [sync]);

  useEffect(() => {
    let alive = true;
    let created: FriendlyEngine | null = null;
    import("@/lib/friendly/engine")
      .then((mod) => mod.FriendlyEngine.create(variant))
      .then((eng) => {
        if (!alive) {
          eng.dispose();
          return;
        }
        created = eng;
        engineRef.current = eng;
        sync(eng);
        setPhase("playing");
      })
      .catch(() => {
        if (alive) setPhase("error");
      });
    return () => {
      alive = false;
      created?.dispose();
      if (engineRef.current === created) engineRef.current = null;
    };
  }, [variant, sync]);

  useEffect(() => {
    window.__friendlyMove = (uci: string) => {
      const eng = engineRef.current;
      if (!eng || !eng.isHumanTurn) return false;
      if (!eng.tryHumanMove(uci.slice(0, 2), uci.slice(2, 4))) return false;
      void afterMove();
      return true;
    };
    return () => {
      delete window.__friendlyMove;
    };
  }, [afterMove]);

  const onSquareTap = useCallback(
    (sq: Square) => {
      const eng = engineRef.current;
      if (!eng || phase !== "playing" || !eng.isHumanTurn) return;
      if (selected && dots.includes(sq)) {
        if (eng.tryHumanMove(selected, sq)) void afterMove();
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
    [phase, selected, dots, afterMove],
  );

  const onDrop = useCallback(
    (from: Square, to: Square): boolean => {
      const eng = engineRef.current;
      if (!eng || phase !== "playing" || !eng.isHumanTurn) return false;
      if (!eng.tryHumanMove(from, to)) return false;
      void afterMove();
      return true;
    },
    [phase, afterMove],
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
