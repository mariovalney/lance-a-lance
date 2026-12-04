import { useEffect, useMemo, useState, type FC } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Board } from "@/components/board/Board";
import { RichText } from "@/components/common/RichText";
import { MaterialBalance, MoveList } from "@/components/game/parts";
import { LineDialog } from "@/components/game/LineDialog";
import { moveLabel } from "@/components/lesson/steps/moveText";
import type { FamousGame } from "@/content/famous/types";
import { lineUci, positionsOf } from "@/content/famous/replay";
import { materialFor } from "@shared/material";
import { goBack, paths, routeState } from "@/lib/router";

/** "12." for White's move, "12..." for Black's. */
const moveNumber = (ply: number) => `${Math.ceil(ply / 2)}${ply % 2 ? "." : "..."}`;

/** The top of the famous games' screens. */
export const FamousHeader: FC<{ onBack: () => void; subtitle: string; material?: number | null }> = ({ onBack, subtitle, material = null }) => (
  <header className="mx-auto flex w-full max-w-[30rem] items-center gap-1.5 px-2 pt-2">
    <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 rounded-full" onClick={onBack} aria-label="Voltar">
      <ArrowLeft className="!h-5 !w-5" />
    </Button>
    <div className="flex min-w-0 flex-1 flex-col">
      <span className="font-display text-lg font-bold leading-tight">Partidas famosas</span>
      <span className="truncate text-xs text-muted-foreground">{subtitle}</span>
    </div>
    {material !== null && <MaterialBalance value={material} />}
  </header>
);

/**
 * A famous game at `/famosas/<id>`, played move by move with a comment on
 * each: the move read out, why it was played, what it draws on the board, and
 * the lines that were not played. The move shown is kept with the page's
 * history entry, so a reload or coming back lands on it.
 */
export const FamousViewer: FC<{ game: FamousGame }> = ({ game }) => {
  const positions = useMemo(() => positionsOf(game), [game]);
  const last = game.moves.length;
  const [ply, setPly] = useState(() => {
    const kept = Number(routeState().ply);
    return Number.isInteger(kept) && kept >= 0 && kept <= last ? kept : 0;
  });
  const [openLine, setOpenLine] = useState<number | null>(null);

  const go = (to: number) => {
    const next = Math.max(0, Math.min(last, to));
    setPly(next);
    window.history.replaceState({ ...routeState(), ply: next }, "");
  };

  // The arrow keys walk the moves, as on any board online, unless a line is open.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (openLine !== null || event.altKey || event.ctrlKey || event.metaKey) return;
      const to = { ArrowLeft: ply - 1, ArrowRight: ply + 1, Home: 0, End: last }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      go(to);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const shown = positions[ply];
  const note = ply > 0 ? game.moves[ply - 1] : null;
  const line = note && openLine !== null ? note.lines?.[openLine] : undefined;
  const lineStart = line?.from === "before" ? positions[ply - 1] : shown;

  return (
    <div className="flex h-full flex-col bg-background">
      <FamousHeader onBack={() => goBack(paths.famousTopic(game.topic))} subtitle={game.title} material={materialFor(shown.fen, game.side)} />

      <main
        className="flex min-h-0 flex-1 flex-col overflow-y-auto"
        data-famous={JSON.stringify({ id: game.id, ply, plies: last, lines: note?.lines?.length ?? 0 })}
      >
        <div className="mx-auto flex min-h-0 w-full max-w-[30rem] flex-1 flex-col gap-3 px-4 pb-4 pt-3">
          <Board
            spec={{
              fen: shown.fen,
              orientation: game.side === "w" ? "white" : "black",
              // Once an area is drawn it is the point; the last move would only blur it.
              lastMove: note?.area ? undefined : (shown.lastMove ?? undefined),
              arrows: note?.arrows,
              marks: note?.marks,
              area: note?.area,
            }}
            balanceCoords
            ariaLabel={`${game.title}, ${ply === 0 ? "posição inicial" : `depois de ${moveNumber(ply)} ${note!.san}`}`}
          />

          <section className="flex flex-col gap-1.5 rounded-xl border bg-card px-3.5 py-3 text-[15px] leading-snug" aria-live="polite" data-famous-note={ply}>
            {note && shown.move ? (
              <>
                <p className="font-semibold">
                  <span className="font-mono tabular text-muted-foreground">{moveNumber(ply)}</span> <RichText text={moveLabel(shown.move)} />
                </p>
                <p>
                  <RichText text={note.text} />
                </p>
                {note.lines?.length ? (
                  <p className="flex flex-wrap gap-x-3 gap-y-1">
                    {note.lines.map((l, i) => (
                      <button key={i} type="button" onClick={() => setOpenLine(i)} className="text-left font-medium underline underline-offset-4" data-famous-line={i}>
                        <RichText text={l.title} />
                      </button>
                    ))}
                  </p>
                ) : null}
                {ply === last && (
                  <p className="text-sm text-muted-foreground">
                    Resultado: <span className="font-mono font-semibold tabular text-foreground">{game.result}</span>.{game.ending && <> {game.ending}</>}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  {game.white} (brancas) x {game.black} (pretas). {game.place}, <span className="font-mono tabular">{game.year}</span>.
                </p>
                <p>
                  <RichText text={game.intro} />
                </p>
                <a href={game.source.href} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground">
                  Fonte: {game.source.label}
                </a>
              </>
            )}
          </section>

          <MoveList sans={game.moves.map((m) => m.san)} current={ply} onPick={go} />
        </div>
      </main>

      <div className="border-t bg-card px-4 pt-3 pb-safe">
        <div className="mx-auto grid w-full max-w-[30rem] grid-cols-4 gap-2">
          <Button variant="outline" className="h-11 rounded-xl" aria-label="Início da partida" disabled={ply === 0} onClick={() => go(0)}>
            <ChevronsLeft className="!h-5 !w-5" />
          </Button>
          <Button variant="outline" className="h-11 rounded-xl" aria-label="Lance anterior" disabled={ply === 0} onClick={() => go(ply - 1)}>
            <ChevronLeft className="!h-5 !w-5" />
          </Button>
          <Button variant="outline" className="h-11 rounded-xl" aria-label="Próximo lance" disabled={ply === last} onClick={() => go(ply + 1)}>
            <ChevronRight className="!h-5 !w-5" />
          </Button>
          <Button variant="outline" className="h-11 rounded-xl" aria-label="Fim da partida" disabled={ply === last} onClick={() => go(last)}>
            <ChevronsRight className="!h-5 !w-5" />
          </Button>
        </div>
      </div>

      {line && (
        <LineDialog
          key={`${ply}:${openLine}`}
          open
          onOpenChange={(open) => !open && setOpenLine(null)}
          fen={lineStart.fen}
          line={lineUci(lineStart.fen, line.moves)}
          previous={lineStart.lastMove}
          orientation={game.side}
          title={line.title}
        />
      )}
    </div>
  );
};
