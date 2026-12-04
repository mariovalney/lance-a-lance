import { useState, type FC } from "react";
import { ArrowLeft, Dices, Flag, Mountain, Shuffle, Zap, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FRIENDLY_VARIANTS, type FriendlyVariant } from "@/lib/friendly/variants";

const ICONS: Record<string, LucideIcon> = {
  kingofthehill: Mountain,
  "3check": Zap,
  racingkings: Flag,
  chess960: Shuffle,
};

export const FriendlyScreen: FC<{ onBack: () => void }> = ({ onBack }) => {
  const [selected, setSelected] = useState<FriendlyVariant | null>(null);

  return (
    <div className="flex h-full flex-col bg-background">
      <header className="mx-auto flex w-full max-w-[30rem] items-center gap-1.5 px-2 pt-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 shrink-0 rounded-full"
          onClick={selected ? () => setSelected(null) : onBack}
          aria-label="Voltar"
        >
          <ArrowLeft className="!h-5 !w-5" />
        </Button>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-lg font-bold leading-tight">{selected ? selected.name : "Amistoso"}</span>
          <span className="text-xs text-muted-foreground">{selected ? selected.goal : "Modos diferentes, sem rating nem histórico"}</span>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-3 px-4 pb-10 pt-3">
        {selected ? (
          <div className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground" data-variant-selected={selected.id}>
            Em breve você joga {selected.name} por aqui.
          </div>
        ) : (
          FRIENDLY_VARIANTS.map((v) => {
            const Icon = ICONS[v.id] ?? Dices;
            return (
              <button
                key={v.id}
                data-variant={v.id}
                onClick={() => setSelected(v)}
                className="flex items-center gap-3 rounded-2xl border bg-card p-3.5 text-left transition-colors hover:bg-accent"
              >
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-success-soft text-success" aria-hidden>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="font-display text-base font-bold leading-tight">{v.name}</span>
                  <span className="text-sm text-muted-foreground">{v.goal}</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
