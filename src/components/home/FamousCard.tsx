import type { FC } from "react";
import { Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FAMOUS_GAMES } from "@/content/famous";

export const FamousCard: FC<{ onOpen: () => void }> = ({ onOpen }) => (
  <section className="flex items-center gap-3 rounded-2xl border bg-card p-3.5" aria-label="Partidas famosas">
    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary" aria-hidden>
      <Landmark className="h-5 w-5" />
    </div>
    <div className="flex min-w-0 flex-1 flex-col">
      <span className="font-display text-base font-bold leading-tight">Partidas famosas</span>
      <span className="text-sm text-muted-foreground">
        <span className="font-mono tabular">{FAMOUS_GAMES.length}</span> comentadas lance a lance
      </span>
    </div>
    <Button onClick={onOpen} className="h-10 shrink-0 rounded-xl px-4 font-bold">
      Ver
    </Button>
  </section>
);
