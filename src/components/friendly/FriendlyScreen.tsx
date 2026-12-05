import { useId, type FC } from "react";
import { ArrowLeft, Dices, Flag, Mountain, Shuffle, Zap, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FRIENDLY_LEVELS, friendlyLevel } from "@/lib/friendly/levels";
import { FRIENDLY_VARIANTS } from "@/lib/friendly/variants";
import { navigate, paths } from "@/lib/router";
import { updateSettings, useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  kingofthehill: Mountain,
  "3check": Zap,
  racingkings: Flag,
  chess960: Shuffle,
};

const HEADING = "text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground";

export const FriendlyScreen: FC<{ onBack: () => void }> = ({ onBack }) => {
  const level = friendlyLevel(useSettings().friendlyLevel);
  const levelId = useId();
  const modesId = useId();
  return (
    <div className="flex h-full flex-col bg-background">
      <header className="mx-auto flex w-full max-w-[30rem] items-center gap-1.5 px-2 pt-2">
        <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 rounded-full" onClick={onBack} aria-label="Voltar ao início">
          <ArrowLeft className="!h-5 !w-5" />
        </Button>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-lg font-bold leading-tight">Amistoso</span>
          <span className="text-xs text-muted-foreground">Modos diferentes, sem rating nem histórico</span>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-5 px-4 pb-10 pt-3">
        <section className="flex flex-col gap-2" aria-labelledby={levelId}>
          <h2 id={levelId} className={HEADING}>
            Nível do computador
          </h2>
          <div className="grid grid-cols-3 gap-2" role="group" aria-labelledby={levelId}>
            {FRIENDLY_LEVELS.map((l) => (
              <button
                key={l.id}
                type="button"
                data-friendly-level={l.id}
                aria-pressed={l.id === level.id}
                onClick={() => updateSettings({ friendlyLevel: l.id })}
                className={cn(
                  "h-11 rounded-xl border-2 text-[15px] font-semibold transition-colors",
                  l.id === level.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-accent",
                )}
              >
                {l.name}
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2" aria-labelledby={modesId}>
          <h2 id={modesId} className={HEADING}>
            Modos
          </h2>
          <div className="flex flex-col gap-3">
            {FRIENDLY_VARIANTS.map((v) => {
              const Icon = ICONS[v.id] ?? Dices;
              return (
                <button
                  key={v.id}
                  data-variant={v.id}
                  onClick={() => navigate(paths.friendlyGame(v.id))}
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
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
