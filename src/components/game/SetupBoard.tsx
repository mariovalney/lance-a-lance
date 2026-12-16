import { useRef, useState, type FC, type MouseEvent, type TouchEvent } from "react";
import { SparePiece } from "react-chessboard";
import { Board } from "@/components/board/Board";
import { aside, kingsOnly, placementOf, setupFen, type PieceCode, type Placement } from "@/lib/chess/setup";
import { START_FEN, type Square } from "@/lib/chess/squares";
import type { Color } from "@/lib/chess/game";
import { cn } from "@/lib/utils";

type Picked = { square: Square } | { piece: PieceCode } | null;

/** Singular, plural, feminine. */
const NAME: Record<string, [string, string, boolean]> = {
  K: ["Rei", "Reis", false],
  Q: ["Dama", "Damas", true],
  R: ["Torre", "Torres", true],
  B: ["Bispo", "Bispos", false],
  N: ["Cavalo", "Cavalos", false],
  P: ["Peão", "Peões", false],
};

/** "Dama branca", "3 peões pretos" */
function pieceName(piece: PieceCode, count: number): string {
  const [one, many, feminine] = NAME[piece[1]];
  const color = (piece[0] === "w" ? (feminine ? "branca" : "branco") : feminine ? "preta" : "preto") + (count > 1 ? "s" : "");
  return count > 1 ? `${count} ${many.toLowerCase()} ${color}` : `${one} ${color}`;
}

const TURNS: { id: Color; label: string }[] = [
  { id: "w", label: "Brancas" },
  { id: "b", label: "Pretas" },
];

/**
 * The board to set up a game on: any piece moves anywhere, by dragging or by
 * tapping it and then a square. A piece dragged off the board, or tapped and
 * then the discard area, leaves the game; from there it can come back.
 */
export const SetupBoard: FC<{
  placement: Placement;
  onPlacement: (placement: Placement) => void;
  turn: Color;
  onTurn: (turn: Color) => void;
  orientation: "white" | "black";
}> = ({ placement, onPlacement, turn, onTurn, orientation }) => {
  const [picked, setPicked] = useState<Picked>(null);
  const off = aside(placement);
  // A piece beside the board takes touches for dragging, so a tap on it never
  // becomes a click: it is read off the touch, as the board reads its squares.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const tapProps = (onTap: () => void) => ({
    onClick: (e: MouseEvent) => {
      e.stopPropagation();
      onTap();
    },
    onTouchStart: (e: TouchEvent) => {
      touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    onTouchEnd: (e: TouchEvent) => {
      // Never stopped: the drag listens for the same touch's end.
      const from = touch.current;
      const to = e.changedTouches[0];
      touch.current = null;
      if (!from || Math.hypot(to.clientX - from.x, to.clientY - from.y) > 6) return;
      e.preventDefault();
      onTap();
    },
  });

  const put = (piece: PieceCode, to: Square, from?: Square) => {
    const next = { ...placement };
    if (from) delete next[from];
    next[to] = piece;
    onPlacement(next);
  };
  const discard = (from: Square) => {
    const next = { ...placement };
    delete next[from];
    onPlacement(next);
  };

  const tapSquare = (sq: Square) => {
    if (picked && "piece" in picked) {
      put(picked.piece, sq);
      setPicked(null);
    } else if (picked) {
      if (sq === picked.square) setPicked(null);
      else if (placement[sq]) setPicked({ square: sq });
      else {
        put(placement[picked.square]!, sq, picked.square);
        setPicked(null);
      }
    } else if (placement[sq]) setPicked({ square: sq });
  };

  const tapAside = (piece?: PieceCode) => {
    if (picked && "square" in picked) {
      discard(picked.square);
      setPicked(null);
    } else if (piece) setPicked(picked && "piece" in picked && picked.piece === piece ? null : { piece });
  };

  const reset = (next: Placement) => {
    setPicked(null);
    onPlacement(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <Board
        spec={{ fen: setupFen(placement, turn), orientation }}
        balanceCoords
        ariaLabel="Tabuleiro para montar a partida"
        onSquareTap={tapSquare}
        interaction={{
          selected: picked && "square" in picked ? picked.square : null,
          onDrop: (from, to) => {
            setPicked(null);
            if (from !== to) put(placement[from]!, to, from);
            return true;
          },
          onDropOff: (from) => {
            setPicked(null);
            discard(from);
          },
          onSpareDrop: (piece, to) => {
            setPicked(null);
            put(piece as PieceCode, to);
            return true;
          },
        }}
      >
        <section className="mt-4 flex flex-col gap-2" aria-labelledby="descarte">
          <div className="flex items-center justify-between gap-2">
            <h2 id="descarte" className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              Descarte
            </h2>
            <div className="flex gap-3 text-sm font-medium text-muted-foreground">
              <button type="button" className="underline-offset-4 hover:text-foreground hover:underline" onClick={() => reset(placementOf(START_FEN))}>
                Posição inicial
              </button>
              <button type="button" className="underline-offset-4 hover:text-foreground hover:underline" onClick={() => reset(kingsOnly(placement))}>
                Só os reis
              </button>
            </div>
          </div>
          <div
            className={cn(
              "flex min-h-[3.5rem] flex-col justify-center gap-1 rounded-xl border-2 border-dashed bg-card p-1.5 transition-colors",
              picked && "square" in picked ? "border-primary" : "border-border",
            )}
            onClick={() => tapAside()}
            data-aside-area
          >
            {off.length ? (
              (["w", "b"] as const).map((color) => {
                const row = off.filter((p) => p.piece[0] === color);
                return row.length ? (
                  <div key={color} className="flex flex-wrap gap-1">
                    {row.map(({ piece, count }) => (
                      <div
                        key={piece}
                        className={cn("relative h-11 w-11 rounded-lg", picked && "piece" in picked && picked.piece === piece && "bg-[var(--mark-selected)]")}
                        {...tapProps(() => tapAside(piece))}
                        aria-label={pieceName(piece, count)}
                        data-aside={piece}
                      >
                        <SparePiece pieceType={piece} />
                        {count > 1 && (
                          <span className="pointer-events-none absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-foreground px-1 font-mono text-[10px] font-bold leading-none text-background">
                            {count}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : null;
              })
            ) : (
              <p className="px-2 text-sm text-muted-foreground">Arraste para cá as peças que saem do tabuleiro.</p>
            )}
          </div>
        </section>
      </Board>
      <section className="flex flex-col gap-2" aria-labelledby="comeca">
        <h2 id="comeca" className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Quem começa
        </h2>
        <div className="grid grid-cols-2 gap-2" role="group" aria-labelledby="comeca">
          {TURNS.map((t) => (
            <button
              key={t.id}
              type="button"
              data-turn={t.id}
              aria-pressed={t.id === turn}
              onClick={() => onTurn(t.id)}
              className={cn(
                "h-11 rounded-xl border-2 text-[15px] font-semibold transition-colors",
                t.id === turn ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-accent",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
