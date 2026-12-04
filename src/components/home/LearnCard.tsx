import type { FC } from "react";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ALL_LESSONS } from "@/content/curriculum";
import { useProgress } from "@/lib/progress/useProgress";
import { isCompleted } from "@/lib/progress/availability";

export const LearnCard: FC<{ onOpen: () => void }> = ({ onOpen }) => {
  const { state } = useProgress();
  const done = ALL_LESSONS.filter((r) => isCompleted(state, r.meta.id)).length;
  return (
    <section className="flex items-center gap-3 rounded-2xl border bg-card p-3.5" aria-label="Aprender">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary" aria-hidden>
        <GraduationCap className="h-5 w-5" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-base font-bold leading-tight">Aprender</span>
        <span className="text-sm text-muted-foreground">
          <span className="font-mono font-semibold tabular text-foreground">{done}</span> de{" "}
          <span className="font-mono tabular">{ALL_LESSONS.length}</span> lições
        </span>
      </div>
      <Button onClick={onOpen} className="h-10 shrink-0 rounded-xl px-4 font-bold">
        {done > 0 ? "Continuar" : "Começar"}
      </Button>
    </section>
  );
};
