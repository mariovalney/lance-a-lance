import { useCallback, useEffect, useRef, useState, type FC } from "react";
import { Chess } from "chess.js";
import { Flag, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MoveBoard } from "@/components/board/MoveBoard";
import { FeedbackBar } from "@/components/lesson/FeedbackBar";
import { DEFAULT_ILLEGAL, moveLabel } from "@/components/lesson/steps/moveText";
import { useProgress } from "@/lib/progress/useProgress";
import { ApiError } from "@/lib/auth/api";
import type { Game } from "@/lib/progress/types";
import { RATED_AFTER, isRatedGame } from "@shared/scoring";
import { continues, endOf, levelByRating, levelNear, replay, startPly, type BotLevel } from "@shared/games";
import { useGameEngines } from "@/lib/engine/useGameEngines";
import { atLeast, MIN_THINK_MS } from "@/lib/engine/pace";
import { legalMoves, parseUci, turnOf, uciOf, type Color, type MoveInput } from "@/lib/chess/game";
import type { Square } from "@/lib/chess/squares";
import { moveSound, playSound } from "@/lib/sound";
import { getSettings, updateSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { goBack, navigate, paths } from "@/lib/router";
import { materialFor } from "@shared/material";
import { explainBest } from "@/lib/chess/explain";
import { AssistedSwitch, GameHeader, GameTitle, LevelPicker, MoveList } from "@/components/game/parts";
import { REASON, TITLE } from "@/components/game/text";
import { SetupBoard } from "@/components/game/SetupBoard";
import { isLocalGame } from "@/lib/progress/local";
import { placementOf, setupFen, setupProblem, type Placement } from "@/lib/chess/setup";
import { START_FEN } from "@/lib/chess/squares";

type Side = "w" | "b" | "random";
/**
 * `saving` covers starting, finishing and calling off: the server has to
 * answer first. `build` is a position being set up on the board.
 */
type Phase = "setup" | "build" | "loading" | "playing" | "saving" | "over" | "failed";
type Failure = "start" | "engine" | "finish" | "calloff";

/** The engine's suggestion in an assisted game. */
interface Hint {
  from: Square;
  to: Square;
  /** "`Nf3` (cavalo para f3)" */
  label: string;
  /** What the engine's line shows it wins, when that is sure ("Ganha um peão."). */
  why: string | null;
}

/** How often the screen asks for the game, to follow moves made on another device or through the API. */
const FOLLOW_MS = 2000;

const SIDES: { id: Side; label: string }[] = [
  { id: "w", label: "Brancas" },
  { id: "b", label: "Pretas" },
  { id: "random", label: "Sorteio" },
];

const FAILURE: Record<Failure, string> = {
  start: "A partida não começou.",
  engine: "O computador não carregou.",
  finish: "O resultado não foi salvo.",
  calloff: "A partida não foi cancelada.",
};

function sideToPlay(side: Side): Color {
  return side === "random" ? (Math.random() < 0.5 ? "w" : "b") : side;
}

const levelOf = (rating: number): BotLevel => levelByRating(rating) ?? levelNear(rating);

/** What the board and the move list show for a game after some of its moves, from `setup` if it was set up. */
function boardAt(moves: string[], setup?: string) {
  const chess = replay(moves, setup) ?? new Chess(setup);
  const history = chess.history({ verbose: true });
  const last = history[history.length - 1];
  return {
    chess,
    fen: chess.fen(),
    sans: history.map((m) => m.san),
    lastMove: last ? ([last.from, last.to] as [Square, Square]) : null,
  };
}

/** The moves the player has made in a game set up on the board, where either side may move first. */
function playerMoves(game: Game): number {
  const n = game.moves.length;
  return turnOf(game.setup ?? START_FEN) === game.player ? Math.ceil(n / 2) : Math.floor(n / 2);
}

/** A game against the computer at `/partida`: the one in progress, or the setup for a new one. */
export const GameScreen: FC = () => {
  const { state, games, offline } = useProgress();
  const stats = state.games;
  const engines = useGameEngines();

  // A game in progress picks up where it was, after a reload or on another device.
  const [initial] = useState(() => stats.current);
  const [level, setLevel] = useState<BotLevel>(() => levelByRating(getSettings().gameLevel ?? -1) ?? levelNear(stats.rating));
  const [side, setSide] = useState<Side>(() => getSettings().gameSide ?? "w");
  const [assisted, setAssisted] = useState(() => getSettings().gameAssisted ?? false);
  const [phase, setPhase] = useState<Phase>(initial ? "loading" : "setup");
  const [failure, setFailure] = useState<Failure | null>(null);
  const [game, setGame] = useState<Game | null>(initial);
  const [board, setBoard] = useState(() => boardAt(initial?.moves ?? [], initial?.setup));
  const [placement, setPlacement] = useState<Placement>(() => placementOf(START_FEN));
  const [firstTurn, setFirstTurn] = useState<Color>("w");
  const [thinking, setThinking] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const [hint, setHint] = useState<Hint | null>(null);
  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [confirmResign, setConfirmResign] = useState(false);
  const [finished, setFinished] = useState(0);

  // The game being played, read by the async replies so they never see an
  // older render's values. `game` mirrors it for rendering.
  const current = useRef<Game | null>(initial);
  const chess = useRef(board.chess);
  const resigned = useRef(false);
  // Bumped on every new game, so a reply computed for an old one is dropped.
  const gameId = useRef(0);
  /** Shows a game that has ended, here or elsewhere. */
  const ended = useCallback((done: Game) => {
    gameId.current++;
    const b = boardAt(done.moves, done.setup);
    chess.current = b.chess;
    current.current = null;
    setGame(done);
    setBoard(b);
    setHint(null);
    setThinking(false);
    setFinished((n) => n + 1);
    if (done.ratingDelta !== null) setLastDelta(done.ratingDelta);
    if (done.outcome === "win") playSound("correct");
    if (done.outcome === "loss") playSound("wrong");
    setPhase("over");
  }, []);

  /** Hands the end to the server, which reads the result off the final position. */
  const finish = useCallback(
    async (resign: boolean) => {
      const g = current.current;
      if (!g) return;
      resigned.current = resign;
      setHint(null);
      setThinking(false);
      setPhase("saving");
      try {
        ended(await games.finish(g.id, g.moves, resign, g.undos));
      } catch {
        setFailure("finish");
        setPhase("failed");
      }
    },
    [games, ended],
  );

  /** Plays a move on the board and saves it, or ends the game. Returns false once it is over. */
  const apply = useCallback(
    (input: MoveInput): boolean => {
      const g = current.current!;
      const move = chess.current.move({ from: input.from, to: input.to, promotion: input.promotion ?? "q" });
      const next = { ...g, moves: [...g.moves, uciOf(move)] };
      current.current = next;
      setGame(next);
      setBoard({ ...boardAt(next.moves, next.setup), chess: chess.current });
      playSound(moveSound(move));
      if (endOf(chess.current, g.player)) {
        void finish(false);
        return false;
      }
      games.saveMoves(next.id, next.moves, next.undos);
      return true;
    },
    [games, finish],
  );

  /** The full-strength engine's move for the player, named under the board with its reason. */
  const suggest = useCallback(
    async (id: number) => {
      const g = current.current;
      if (!g?.assisted) return;
      setHint(null);
      try {
        const found = await engines.best([...g.moves]);
        if (!found || id !== gameId.current || current.current?.moves.length !== g.moves.length) return;
        const fen = chess.current.fen();
        const move = new Chess(fen).move(parseUci(found.best));
        const why = explainBest(fen, found.pv, found.score, g.player);
        setHint({ from: move.from as Square, to: move.to as Square, label: moveLabel(move), why });
      } catch {
        /* no hint this move */
      }
    },
    [engines],
  );

  const reply = useCallback(
    async (id: number) => {
      const g = current.current;
      if (!g) return;
      setThinking(true);
      try {
        const uci = await atLeast(MIN_THINK_MS, engines.reply(chess.current.fen(), [...g.moves]));
        if (id !== gameId.current) return;
        if (apply(parseUci(uci))) void suggest(id);
      } catch {
        if (id !== gameId.current) return;
        setFailure("engine");
        setPhase("failed");
      } finally {
        if (id === gameId.current) setThinking(false);
      }
    },
    [engines, apply, suggest],
  );

  /** Loads the engines for the game on the board and hands the turn to whoever has it. */
  const boot = useCallback(
    async (g: Game) => {
      const id = ++gameId.current;
      try {
        await engines.load(levelOf(g.level), g.assisted, g.setup);
      } catch {
        if (id !== gameId.current) return;
        setFailure("engine");
        setPhase("failed");
        return;
      }
      if (id !== gameId.current) return;
      setPhase("playing");
      if (chess.current.turn() !== g.player) void reply(id);
      else void suggest(id);
    },
    [engines, reply, suggest],
  );

  // The saved game's board is already in the initial state; only its engines are left.
  useEffect(() => {
    if (initial) void boot(initial);
  }, [initial, boot]);

  /** Puts a game on the board and loads its engines. */
  const show = (g: Game) => {
    const b = boardAt(g.moves, g.setup);
    chess.current = b.chess;
    current.current = g;
    setGame(g);
    setBoard(b);
    setHint(null);
    setIllegal(false);
    setFailure(null);
    setPhase("loading");
    void boot(g);
  };

  const start = async (setup?: string) => {
    updateSettings({ gameLevel: level.rating, gameSide: side, gameAssisted: assisted });
    setFailure(null);
    setPhase("saving");
    try {
      show(await games.start({ level: level.rating, player: sideToPlay(side), assisted, setup }));
    } catch {
      setFailure("start");
      setPhase("failed");
    }
  };

  /** A game set up on the board starts again from where it was set up, with the same side and level. */
  const restart = async () => {
    setConfirmResign(false);
    const g = current.current ?? game;
    if (!g?.setup) return;
    gameId.current++;
    setThinking(false);
    if (current.current) await games.callOff(current.current.id);
    show(await games.start({ level: g.level, player: g.player, assisted: g.assisted, setup: g.setup }));
  };

  /**
   * Catches up with the server: the open game moved on another device or
   * through the API, ended or was called off there, or a game started there.
   * Moves this screen made and has not saved yet are not a difference; moves
   * taken back through the API are, though the list only got shorter.
   */
  const follow = async (open: Game | null) => {
    const local = current.current;
    // A game played on this device exists here only.
    if (isLocalGame(local)) return;
    if (local && (phase === "playing" || phase === "failed")) {
      if (open?.id === local.id) {
        if (open.undos !== local.undos || !continues(open.moves, local.moves)) show(open);
        return;
      }
      try {
        ended(await games.get(local.id));
      } catch (error) {
        if (!(error instanceof ApiError && error.code === "not_found")) return;
        // Called off elsewhere.
        current.current = null;
        setGame(null);
        if (open) show(open);
        else setPhase("setup");
      }
    } else if (!local && open && (phase === "setup" || phase === "over" || phase === "failed")) {
      show(open);
    }
  };
  const following = useRef(follow);
  useEffect(() => {
    following.current = follow;
  });

  useEffect(() => {
    let busy = false;
    const check = async () => {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const asked = gameId.current;
        const open = await games.current();
        // Something happened here meanwhile; the next round sees it.
        if (asked === gameId.current) await following.current(open);
      } catch {
        /* the next round tries again */
      } finally {
        busy = false;
      }
    };
    const timer = window.setInterval(() => void check(), FOLLOW_MS);
    const onVisible = () => void check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [games]);

  const onMove = (input: MoveInput) => {
    if (phase !== "playing" || thinking) return;
    setIllegal(false);
    setHint(null);
    if (apply(input)) void reply(gameId.current);
  };

  const resign = async () => {
    setConfirmResign(false);
    const g = current.current;
    if (!g) return;
    gameId.current++;
    setThinking(false);
    if (!g.setup && g.moves.length - startPly(g) >= RATED_AFTER) return finish(true);
    // Nothing to keep yet, or ever for a game set up on the board: the game is called off and leaves no trace.
    setPhase("saving");
    try {
      await games.callOff(g.id);
      current.current = null;
      setGame(null);
      setPhase("setup");
    } catch {
      setFailure("calloff");
      setPhase("failed");
    }
  };

  const retry = () => {
    if (failure === "start") void start();
    else if (failure === "finish") void finish(resigned.current);
    else if (failure === "calloff") void resign();
    else if (current.current) show(current.current);
    else setPhase("setup");
  };

  const player: Color = game?.player ?? "w";
  const turn = turnOf(board.fen);
  const legal = phase === "playing" && !thinking && turn === player ? legalMoves(board.fen).map(uciOf) : [];
  const rated = game && !isLocalGame(game) ? isRatedGame({ assisted: game.assisted, study: game.study !== null }, game.moves.length) : false;
  const headerGame = phase === "setup" || phase === "build" ? null : game;
  const built = phase === "build" || Boolean(headerGame?.setup);
  const problem = phase === "build" ? setupProblem(placement, firstTurn) : null;

  let footer;
  if (phase === "setup") {
    footer = (
      <FeedbackBar
        tone="neutral"
        message={offline ? "Sem conexão, a partida não fica salva e não vale rating." : undefined}
        actionLabel="Começar"
        onAction={() => void start()}
        extra={
          <Button variant="outline" className="h-12 w-full rounded-xl bg-card text-base font-bold shadow-none" onClick={() => setPhase("build")}>
            Montar partida
          </Button>
        }
      />
    );
  } else if (phase === "build") {
    footer = (
      <FeedbackBar
        tone="neutral"
        message={problem ?? undefined}
        actionLabel="Iniciar"
        actionDisabled={problem !== null}
        onAction={() => void start(setupFen(placement, firstTurn))}
      />
    );
  } else if (phase === "loading" || phase === "saving") {
    footer = (
      <FeedbackBar
        tone="neutral"
        extra={
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {phase === "loading" ? "Carregando o computador" : "Salvando"}
          </span>
        }
      />
    );
  } else if (phase === "failed" && failure) {
    footer = <FeedbackBar tone="wrong" title={FAILURE[failure]} message="Confira a conexão." actionLabel="Tentar de novo" onAction={retry} />;
  } else if (phase === "over" && game?.outcome && game.reason) {
    const unrated = game.setup
      ? " Partida montada não vale rating."
      : game.offline
        ? " Partida sem conexão não vale rating."
        : game.study
        ? " Partida de estudo não vale rating."
        : game.assisted
          ? " Partida assistida não vale rating."
          : " Partida curta demais para valer rating.";
    footer = (
      <FeedbackBar
        tone={game.outcome === "win" ? "correct" : game.outcome === "draw" ? "partial" : "wrong"}
        title={TITLE[game.outcome]}
        message={game.ratingDelta === null ? `${REASON[game.reason]}${unrated}` : REASON[game.reason]}
        actionLabel="Nova partida"
        onAction={() => setPhase("setup")}
        extra={
          // A game played on this device is not saved anywhere, so there is nothing to analyse.
          game.setup ? (
            <button
              type="button"
              onClick={() => void restart()}
              className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              <RotateCcw className="h-4 w-4" aria-hidden /> Reiniciar
            </button>
          ) : game.offline ? null : (
            <button
              type="button"
              onClick={() => navigate(paths.gameReview(game.id), { state: { analyse: true } })}
              className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              <Sparkles className="h-4 w-4" aria-hidden /> Ver análise
            </button>
          )
        }
      />
    );
  } else {
    const assistText = game?.assisted && turn === player && !thinking ? (hint ? `Melhor lance: ${hint.label}.${hint.why ? ` ${hint.why}` : ""}` : "Calculando o melhor lance.") : undefined;
    footer = (
      <FeedbackBar
        tone={illegal ? "wrong" : "neutral"}
        message={illegal ? DEFAULT_ILLEGAL : thinking ? "O computador está pensando." : assistText}
        onDismiss={() => setIllegal(false)}
        extra={
          <button
            type="button"
            onClick={() => (rated || game?.setup ? setConfirmResign(true) : void resign())}
            className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            <Flag className="h-4 w-4" aria-hidden /> Abandonar
          </button>
        }
      />
    );
  }

  return (
    <div className="flex h-full flex-col bg-background">
      <GameHeader
        onBack={() => (phase === "build" ? setPhase("setup") : goBack(paths.home))}
        backLabel={phase === "build" ? "Voltar às opções da partida" : "Voltar ao início"}
        title={phase === "build" ? "Montar partida" : undefined}
        subtitle={
          headerGame ? (
            <GameTitle game={headerGame} />
          ) : phase === "build" ? (
            <GameTitle game={{ level: level.rating, study: null, assisted }} />
          ) : offline ? (
            "Sem conexão"
          ) : (
            <>
              <span className="font-mono tabular">{stats.played}</span> {stats.played === 1 ? "partida" : "partidas"}
            </>
          )
        }
        delta={lastDelta}
        version={finished}
        history={phase === "setup" && !offline}
        rating={!offline && !built}
        material={phase === "setup" || phase === "build" ? null : materialFor(board.fen, player)}
      />

      <main
        className="flex min-h-0 flex-1 flex-col overflow-y-auto"
        data-game={JSON.stringify({
          phase,
          player,
          turn,
          legal,
          moves: board.sans.length,
          assisted: Boolean(game?.assisted),
          offline: Boolean(game?.offline),
          setup: phase === "build" ? setupFen(placement, firstTurn) : (headerGame?.setup ?? null),
          problem,
          study: game?.study?.ply ?? null,
          hint: hint ? `${hint.from}${hint.to}` : null,
          ply: null,
        })}
      >
        {/* In a game the screen holds still: the board keeps its place and
            only the move list scrolls, in whatever height is left. */}
        <div className={cn("mx-auto flex w-full max-w-[30rem] flex-col gap-4 px-4 pt-3", phase === "setup" || phase === "build" ? "pb-6" : "min-h-0 flex-1 pb-4")}>
          {phase === "setup" ? (
            <GameSetup level={level} onLevel={setLevel} side={side} onSide={setSide} assisted={assisted} onAssisted={setAssisted} />
          ) : phase === "build" ? (
            <SetupBoard placement={placement} onPlacement={setPlacement} turn={firstTurn} onTurn={setFirstTurn} orientation={side === "b" ? "black" : "white"} />
          ) : (
            <>
              <MoveBoard
                spec={{ orientation: player === "w" ? "white" : "black" }}
                fen={board.fen}
                playerColor={player}
                enabled={phase === "playing" && !thinking}
                lastMove={board.lastMove}
                balanceCoords
                onMove={onMove}
                onIllegal={() => setIllegal(true)}
              />
              <MoveList
                sans={board.sans}
                current={board.sans.length}
                start={game ? startPly(game) : 0}
                startLabel="Início do estudo"
                blackFirst={game?.setup !== undefined && turnOf(game.setup) === "b"}
              />
            </>
          )}
        </div>
      </main>

      {footer}

      <Dialog open={confirmResign} onOpenChange={setConfirmResign}>
        <DialogContent className="max-w-[22rem] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Abandonar a partida?</DialogTitle>
            <DialogDescription>{game?.setup ? "A posição montada não fica salva." : "Conta como derrota no rating."}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <Button className="h-11 w-full rounded-xl font-bold" onClick={() => setConfirmResign(false)}>
              Continuar jogando
            </Button>
            {game?.setup && playerMoves(game) > 0 && (
              <Button variant="outline" className="h-11 w-full rounded-xl font-bold" onClick={() => void restart()}>
                <RotateCcw aria-hidden /> Reiniciar
              </Button>
            )}
            <Button variant="ghost" className="h-11 w-full rounded-xl text-danger hover:text-danger" onClick={() => void resign()}>
              Abandonar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const GameSetup: FC<{
  level: BotLevel;
  onLevel: (l: BotLevel) => void;
  side: Side;
  onSide: (s: Side) => void;
  assisted: boolean;
  onAssisted: (v: boolean) => void;
}> = ({ level, onLevel, side, onSide, assisted, onAssisted }) => (
  <>
    <LevelPicker level={level.rating} onLevel={onLevel} />
    <section className="flex flex-col gap-2" aria-labelledby="lado">
      <h2 id="lado" className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
        Suas peças
      </h2>
      <div className="grid grid-cols-3 gap-2" role="group" aria-labelledby="lado">
        {SIDES.map((s) => (
          <button
            key={s.id}
            type="button"
            data-side={s.id}
            aria-pressed={s.id === side}
            onClick={() => onSide(s.id)}
            className={cn(
              "h-11 rounded-xl border-2 text-[15px] font-semibold transition-colors",
              s.id === side ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-accent",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
    </section>
    <AssistedSwitch id="game-assisted" checked={assisted} onChange={onAssisted} />
  </>
);
