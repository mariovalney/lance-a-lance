import type { FC } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CURRICULUM, ALL_LESSONS, type LessonRef } from "@/content/curriculum";
import { ContinueCard } from "@/components/home/ContinueCard";
import { FamousCard } from "@/components/home/FamousCard";
import { ModuleSection } from "@/components/home/ModuleSection";
import { useProgress } from "@/lib/progress/useProgress";
import { isCompleted, nextLesson } from "@/lib/progress/availability";
import { navigate, paths } from "@/lib/router";

export const LearnScreen: FC<{ onStart: (ref: LessonRef) => void; onBack: () => void }> = ({ onStart, onBack }) => {
  const { state } = useProgress();
  const current = nextLesson(state);
  const openModule = current?.module.id ?? CURRICULUM[0].id;
  const doneCount = ALL_LESSONS.filter((r) => isCompleted(state, r.meta.id)).length;

  return (
    <div className="flex h-full flex-col bg-background">
      <header className="mx-auto flex w-full max-w-[30rem] items-center gap-1.5 px-2 pt-2">
        <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 rounded-full" onClick={onBack} aria-label="Voltar ao início">
          <ArrowLeft className="!h-5 !w-5" />
        </Button>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-lg font-bold leading-tight">Aprender</span>
          <span className="text-xs text-muted-foreground">
            <span className="font-mono tabular">{doneCount}</span> de <span className="font-mono tabular">{ALL_LESSONS.length}</span> lições
          </span>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-5 px-4 pb-10 pt-3">
        <ContinueCard onStart={onStart} />
        <FamousCard onOpen={() => navigate(paths.famous)} />

        <section aria-labelledby="trilha" className="flex flex-col">
          <h2 id="trilha" className="pb-1 font-display text-lg font-bold">
            Trilha
          </h2>
          <div className="rounded-2xl border bg-card px-3">
            {CURRICULUM.map((m) => (
              <ModuleSection key={m.id} module={m} defaultOpen={m.id === openModule} onStart={onStart} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
