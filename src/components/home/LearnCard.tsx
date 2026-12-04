import type { FC } from "react";
import { GraduationCap } from "lucide-react";
import { ALL_LESSONS } from "@/content/curriculum";
import { useProgress } from "@/lib/progress/useProgress";
import { isCompleted } from "@/lib/progress/availability";

export const LearnCard: FC<{ onOpen: () => void }> = ({ onOpen }) => {
  const { state } = useProgress();
  const done = ALL_LESSONS.filter((r) => isCompleted(state, r.meta.id)).length;
  return (
    <button
      onClick={onOpen}
      aria-label="Aprender"
      className="flex w-full items-center gap-3 rounded-2xl border bg-card p-3.5 text-left transition-colors hover:bg-accent"
    >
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
    </button>
  );
};
