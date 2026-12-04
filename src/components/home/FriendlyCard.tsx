import type { FC } from "react";
import { Dices } from "lucide-react";

export const FriendlyCard: FC<{ onOpen: () => void }> = ({ onOpen }) => (
  <button
    onClick={onOpen}
    aria-label="Amistoso"
    className="flex w-full items-center gap-3 rounded-2xl border bg-card p-3.5 text-left transition-colors hover:bg-accent"
  >
    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-success-soft text-success" aria-hidden>
      <Dices className="h-5 w-5" />
    </div>
    <div className="flex min-w-0 flex-1 flex-col">
      <span className="font-display text-base font-bold leading-tight">Amistoso</span>
      <span className="text-sm text-muted-foreground">Modos diferentes, só por diversão</span>
    </div>
  </button>
);
