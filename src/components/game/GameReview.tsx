import { useEffect, useRef, useState, type FC } from "react";
import { Chess } from "chess.js";
import { Check, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Copy, Loader2, Sparkles, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MoveBoard } from "@/components/board/MoveBoard";
import { FeedbackBar } from "@/components/lesson/FeedbackBar";
import { GameHeader, GameTitle, MoveList } from "@/components/game/parts";
import { useProgress } from "@/lib/progress/useProgress";
import type { Game } from "@/lib/progress/types";
import type { PositionEval } from "@shared/types";
import { ApiError } from "@/lib/auth/api";
import { endOf, replay, startPly } from "@shared/games";
import type { Square } from "@/lib/chess/squares";
import { gamePgn, pgnFileName } from "@/lib/chess/pgn";
import { GLYPH, isGood, judgements, lacksAlternatives } from "@shared/analysis";
import { JUDGEMENT_COLOR, JUDGEMENT_WORD } from "@/lib/chess/judgement";
import { analyseGame } from "@/lib/engine/analyse";
import { useWakeLock } from "@/lib/wakeLock";
import { parseUci } from "@/lib/chess/game";
import { moveLabel } from "@/components/lesson/steps/moveText";
import { cn } from "@/lib/utils";
import { RichText } from "@/components/common/RichText";
import { LineDialog } from "@/components/game/LineDialog";
import { StudyDialog } from "@/components/game/StudyDialog";
import { forgetRouteState, goBack, navigate, paths, routeState } from "@/lib/router";
import { materialFor } from "@shared/material";
import { isLocalGame, isLocalId } from "@/lib/progress/local";
import { explainBrilliant, explainMove, explainOnly } from "@/lib/chess/explain";

/** The game after its first `ply` moves, from `setup` when it was set up on the board. */
function positionAt(moves: string[], ply: number, setup?: string) {
  const chess = replay(moves.slice(0, ply), setup) ?? new Chess(setup);
  const history = chess.history({ verbose: true });
  const last = history[history.length - 1];
  return { fen: chess.fen(), lastMove: last ? ([last.from, last.to] as [Square, Square]) : null };
}

/** The engine's move in a position, as the lessons write moves: "`Nf3` (cavalo para f3)". */
function bestAt(fen: string, uci: string) {
  const move = new Chess(fen).move(parseUci(uci));
  return { from: move.from as Square, to: move.to as Square, label: moveLabel(move) };
}

/**
 * An analysis saved before the engine's lines were kept (it judges, but cannot
 * say why) or before the best alternatives were searched (it cannot tell an
 * only move): it is offered again.
 */
const outdated = (g: Game) => Boolean(g.analysis && (g.analysis.some((e) => e.best !== null && !e.pv) || lacksAlternatives(g.analysis, g.moves)));

/** An analysis stopped halfway: it covers the first positions only. */
const isPartial = (g: Game) => Boolean(g.analysis && g.analysis.length < g.moves.length + 1);

/** How often a running analysis is saved, in positions, so leaving the screen or losing the tab costs little. */
const SAVE_EVERY = 10;

/** Where the analysis is: not run, running (how far), or failed. A finished one lives on the game. */
type Analysing = { kind: "idle" } | { kind: "running"; done: number; total: number } | { kind: "failed" };

/** Every move of a game, in SAN. */
const sansOf = (g: Game) => (replay(g.moves, g.setup) ?? new Chess(g.setup)).history();

type Loaded = { kind: "loading" } | { kind: "missing" } | { kind: "failed" } | { kind: "ready"; game: Game; sans: string[] };

/** Copies the game as PGN; where the clipboard is out of reach (an old browser, a page not on HTTPS), saves a file. */
async function exportPgn(game: Game): Promise<"copied" | "saved"> {
  const pgn = gamePgn(game);
  try {
    await navigator.clipboard.writeText(pgn);
    return "copied";
  } catch {
    const url = URL.createObjectURL(new Blob([pgn], { type: "application/x-chess-pgn" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = pgnFileName(game);
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return "saved";
  }
}

/**
 * A finished game at `/partidas/<id>`, replayed move by move. Only its owner
 * gets it from the server; the last game played on the device comes from the
 * device, analysis included. Mount it keyed by the id, so another game picked
 * in the history starts clean.
 */
export const GameReview: FC<{ gameId: string }> = ({ gameId }) => {
  const { games } = useProgress();
  const [loaded, setLoaded] = useState<Loaded>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [ply, setPly] = useState(0);
  const [exported, setExported] = useState<"copied" | "saved" | null>(null);
  const [analysing, setAnalysing] = useState<Analysing>({ kind: "idle" });
  const abort = useRef<AbortController | null>(null);

  // Leaving the screen stops an analysis halfway; what it covered is saved.
  useEffect(() => () => abort.current?.abort(), []);
  useWakeLock(analysing.kind === "running");

  const show = (game: Game) => setLoaded({ kind: "ready", game, sans: sansOf(game) });

  /** Saves an analysis so far, in order: a later save never lands before an earlier one. */
  const saving = useRef<Promise<unknown>>(Promise.resolve());
  const save = (id: string, analysis: PositionEval[]) => {
    const run = saving.current.then(() => games.saveAnalysis(id, analysis));
    saving.current = run.catch(() => undefined);
    return run;
  };

  /**
   * A study's first positions are those of the game it began from: their
   * evaluations come from that game's analysis, when it is up to date. Not the
   * position where the study begins: whether it needs the best alternative
   * depends on the move played there, which is the study's own.
   */
  const carried = async (g: Game): Promise<PositionEval[]> => {
    if (!g.study?.from) return [];
    try {
      const source = await games.get(g.study.from);
      return source.analysis && !outdated(source) ? source.analysis.slice(0, g.study.ply) : [];
    } catch {
      return [];
    }
  };

  /**
   * Runs the analysis, from where a stopped one left off, and saves it every
   * few positions and when it stops, so it can be continued.
   */
  const analyse = async (g: Game) => {
    const controller = new AbortController();
    abort.current = controller;
    const total = g.moves.length + 1;
    setAnalysing({ kind: "running", done: g.analysis && !outdated(g) ? g.analysis.length : 0, total });
    const known = g.analysis && !outdated(g) ? g.analysis : await carried(g);
    let sofar = known;
    let saved = known.length;
    try {
      const analysis = await analyseGame(
        g.moves,
        (done, all, evals) => {
          sofar = evals;
          setAnalysing({ kind: "running", done, total: all });
          if (done - saved >= SAVE_EVERY && done < all) {
            saved = done;
            void save(g.id, evals).then(show, () => undefined);
          }
        },
        controller.signal,
        known,
        g.setup,
      );
      show(await save(g.id, analysis));
      setAnalysing({ kind: "idle" });
    } catch {
      if (sofar.length > saved) void save(g.id, sofar).then(show, () => undefined);
      setAnalysing(controller.signal.aborted ? { kind: "idle" } : { kind: "failed" });
    }
  };
  const cancel = () => abort.current?.abort();

  // Opened from the end of a game ("Ver análise"): the analysis starts on its
  // own as soon as the game arrives, once, and a reload does not start it again.
  const autoStart = useRef(routeState().analyse === true);
  const start = useRef(analyse);
  useEffect(() => {
    start.current = analyse;
  });

  useEffect(() => {
    let alive = true;
    games
      .get(gameId)
      .then((game) => {
        if (!alive) return;
        setLoaded({ kind: "ready", game, sans: sansOf(game) });
        setPly(game.moves.length);
        if (autoStart.current) {
          autoStart.current = false;
          forgetRouteState("analyse");
          if (!game.analysis || outdated(game) || isPartial(game)) void start.current(game);
        }
      })
      .catch((error: unknown) => {
        if (alive) setLoaded({ kind: error instanceof ApiError && error.code === "not_found" ? "missing" : "failed" });
      });
    return () => {
      alive = false;
    };
  }, [games, gameId, attempt]);

  useEffect(() => {
    if (!exported) return;
    const t = setTimeout(() => setExported(null), 2000);
    return () => clearTimeout(t);
  }, [exported]);

  const current = loaded;
  const close = () => goBack(paths.game);
  const game = current.kind === "ready" ? current.game : null;
  const shown = game ? positionAt(game.moves, ply, game.setup) : null;
  const marks = game?.analysis ? judgements(game.analysis, game.moves, game.setup) : [];
  // The move that led to the board shown, if the analysis judged it, and what
  // the engine preferred there; an only move was the engine's own.
  const mark = ply > 0 ? marks[ply - 1] : null;
  const good = isGood(mark);
  const preferred = mark && !good && game?.analysis?.[ply - 1]?.best ? bestAt(positionAt(game.moves, ply - 1, game.setup).fen, game.analysis[ply - 1].best!) : null;
  const why = !mark || !game ? null : mark === "brilliant" ? explainBrilliant(game, ply) : good ? explainOnly(game, ply) : explainMove(game, ply);
  const toAnalyse = game ? !game.analysis || outdated(game) || isPartial(game) : false;
  // The engine's line from the position before the judged move: why it preferred its move.
  const bestLine = mark ? game?.analysis?.[ply - 1]?.pv : undefined;
  const [lineOpen, setLineOpen] = useState(false);
  // A study can start from any move after which the game went on.
  const playable = game && ply > 0 ? !endOf(replay(game.moves.slice(0, ply), game.setup)!, game.player) : false;
  const [studyOpen, setStudyOpen] = useState(false);
  const source = game?.study?.from;

  let footer;
  if (current.kind === "loading") {
    footer = (
      <FeedbackBar
        tone="neutral"
        extra={
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Carregando
          </span>
        }
      />
    );
  } else if (current.kind === "missing") {
    footer = <FeedbackBar tone="wrong" title="Partida não encontrada." actionLabel="Voltar" onAction={() => navigate(paths.game, { replace: true })} />;
  } else if (current.kind === "failed") {
    footer = <FeedbackBar tone="wrong" title="A partida não carregou." message="Confira a conexão." actionLabel="Tentar de novo" onAction={() => setAttempt((n) => n + 1)} />;
  } else {
    const last = current.game.moves.length;
    const step = (to: number) => setPly(Math.max(0, Math.min(last, to)));
    // The analysis, while there is one to run, gets a row of its own above the
    // rest, so the arrows and Fechar keep their place.
    footer = (
      <div className="border-t bg-card px-4 pt-3 pb-safe">
        <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-2">
          {toAnalyse &&
            (analysing.kind === "running" ? (
              <Button variant="outline" className="h-11 rounded-xl font-bold" aria-label="Cancelar a análise" onClick={cancel}>
                <Loader2 className="!h-4 !w-4 animate-spin" />
                <span className="font-mono tabular">
                  {analysing.done}/{analysing.total}
                </span>
                · Cancelar
              </Button>
            ) : (
              <Button variant="outline" className="h-11 rounded-xl font-bold" onClick={() => void analyse(current.game)}>
                <Sparkles className="!h-4 !w-4" />
                {!current.game.analysis ? "Analisar" : outdated(current.game) ? "Analisar de novo" : "Continuar análise"}
              </Button>
            ))}
          <div className="grid grid-cols-4 gap-2">
            <Button variant="outline" className="h-11 rounded-xl" aria-label="Início da partida" disabled={ply === 0} onClick={() => step(0)}>
              <ChevronsLeft className="!h-5 !w-5" />
            </Button>
            <Button variant="outline" className="h-11 rounded-xl" aria-label="Lance anterior" disabled={ply === 0} onClick={() => step(ply - 1)}>
              <ChevronLeft className="!h-5 !w-5" />
            </Button>
            <Button variant="outline" className="h-11 rounded-xl" aria-label="Próximo lance" disabled={ply === last} onClick={() => step(ply + 1)}>
              <ChevronRight className="!h-5 !w-5" />
            </Button>
            <Button variant="outline" className="h-11 rounded-xl" aria-label="Fim da partida" disabled={ply === last} onClick={() => step(last)}>
              <ChevronsRight className="!h-5 !w-5" />
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="h-11 w-11 shrink-0 rounded-xl p-0"
              aria-label={exported === "copied" ? "PGN copiado" : exported === "saved" ? "PGN salvo em arquivo" : "Copiar PGN"}
              data-exported={exported ?? undefined}
              onClick={() => void exportPgn(current.game).then(setExported)}
            >
              {exported ? <Check className="!h-5 !w-5" /> : <Copy className="!h-5 !w-5" />}
            </Button>
            {/* A study starts from the position on the board, after the move picked. */}
            <Button variant="outline" className="h-11 shrink-0 rounded-xl px-4 font-bold" disabled={!playable} onClick={() => setStudyOpen(true)}>
              <Swords className="!h-4 !w-4" />
              Rejogar
            </Button>
            <Button className="h-11 flex-1 rounded-xl font-bold" onClick={close}>
              Fechar
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-background">
      <GameHeader
        onBack={close}
        backLabel="Voltar para a partida"
        subtitle={game ? <GameTitle game={game} /> : "Revisão"}
        material={game && shown ? materialFor(shown.fen, game.player) : null}
        rating={game ? !isLocalGame(game) : !isLocalId(gameId)}
      />

      <main
        className="flex min-h-0 flex-1 flex-col overflow-y-auto"
        data-game={JSON.stringify({
          phase: current.kind === "ready" ? "review" : current.kind,
          id: game?.id ?? null,
          player: game?.player ?? "w",
          moves: game?.moves.length ?? 0,
          legal: [],
          assisted: Boolean(game?.assisted),
          study: game?.study?.ply ?? null,
          offline: Boolean(game?.offline),
          setup: game?.setup ?? null,
          hint: null,
          ply: game ? ply : null,
          analysis:
            analysing.kind === "running"
              ? "running"
              : analysing.kind === "failed"
                ? "failed"
                : !game?.analysis
                  ? "none"
                  : !toAnalyse
                    ? "done"
                    : isPartial(game)
                      ? "partial"
                      : "outdated",
          marks: marks.map((m) => (m ? GLYPH[m].symbol : null)),
        })}
      >
        <div className="mx-auto flex min-h-0 w-full max-w-[30rem] flex-1 flex-col gap-4 px-4 pb-4 pt-3">
          {game && shown && current.kind === "ready" && (
            <>
              <MoveBoard
                spec={{ orientation: game.player === "w" ? "white" : "black" }}
                fen={shown.fen}
                playerColor={game.player}
                enabled={false}
                lastMove={shown.lastMove}
                extraArrows={preferred ? [{ from: preferred.from, to: preferred.to, tone: "good" }] : undefined}
                balanceCoords
                onMove={() => undefined}
                onIllegal={() => undefined}
              />
              {analysing.kind === "failed" && <p className="text-sm text-muted-foreground">A análise não terminou. Tente de novo.</p>}
              {mark && (
                <p className="text-sm">
                  <span className={cn("font-bold", JUDGEMENT_COLOR[mark])}>{JUDGEMENT_WORD[mark]}.</span>
                  {preferred && (
                    <>
                      {" "}
                      <RichText text={`Melhor era ${preferred.label}.`} className="inline" />
                    </>
                  )}
                  {why && <> {why}</>}
                  {bestLine?.length ? (
                    <>
                      {" "}
                      <button type="button" onClick={() => setLineOpen(true)} className="font-medium underline underline-offset-4">
                        Ver lances
                      </button>
                    </>
                  ) : null}
                </p>
              )}
              <MoveList
                sans={current.sans}
                from={game.setup}
                current={ply}
                onPick={setPly}
                mark={(p) => {
                  const m = marks[p - 1];
                  return m ? <span className={cn("font-bold", JUDGEMENT_COLOR[m])}>{GLYPH[m].symbol}</span> : null;
                }}
                start={startPly(game)}
                startLabel={
                  <>
                    Início do estudo
                    {source && (
                      <>
                        {" · "}
                        <button type="button" onClick={() => navigate(paths.gameReview(source))} className="underline underline-offset-4 hover:text-foreground">
                          ver a partida original
                        </button>
                      </>
                    )}
                  </>
                }
              />
            </>
          )}
        </div>
      </main>

      {footer}

      {game && bestLine?.length ? (
        <LineDialog
          open={lineOpen}
          onOpenChange={setLineOpen}
          fen={positionAt(game.moves, ply - 1, game.setup).fen}
          line={bestLine}
          previous={positionAt(game.moves, ply - 1, game.setup).lastMove}
          orientation={game.player}
        />
      ) : null}

      {game && playable && <StudyDialog key={ply} open={studyOpen} onOpenChange={setStudyOpen} game={game} ply={ply} />}
    </div>
  );
};
