import type { FC } from "react";
import { CURRICULUM, ALL_LESSONS, type LessonRef } from "@/content/curriculum";
import { StatsHeader } from "@/components/home/StatsHeader";
import { ContinueCard } from "@/components/home/ContinueCard";
import { GameCard } from "@/components/home/GameCard";
import { FamousCard } from "@/components/home/FamousCard";
import { PuzzleCard } from "@/components/home/PuzzleCard";
import { ModuleSection } from "@/components/home/ModuleSection";
import { useProgress } from "@/lib/progress/useProgress";
import { isCompleted, nextLesson } from "@/lib/progress/availability";

export const HomeScreen: FC<{ onStart: (ref: LessonRef) => void; onPuzzles: () => void; onGame: () => void; onFamous: () => void }> = ({
  onStart,
  onPuzzles,
  onGame,
  onFamous,
}) => {
  const { state } = useProgress();
  const current = nextLesson(state);
  const openModule = current?.module.id ?? CURRICULUM[0].id;
  const doneCount = ALL_LESSONS.filter((r) => isCompleted(state, r.meta.id)).length;

  return (
    <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-5 px-4 pb-10">
      <StatsHeader />
      <ContinueCard onStart={onStart} />
      <PuzzleCard onOpen={onPuzzles} />
      <GameCard onOpen={onGame} />
      <FamousCard onOpen={onFamous} />

      <section aria-labelledby="trilha" className="flex flex-col">
        <div className="flex items-baseline justify-between pb-1">
          <h2 id="trilha" className="font-display text-lg font-bold">
            Trilha
          </h2>
          <span className="text-xs text-muted-foreground">
            <span className="font-mono font-semibold tabular">{doneCount}</span> de{" "}
            <span className="font-mono font-semibold tabular">{ALL_LESSONS.length}</span> lições
          </span>
        </div>
        <div className="rounded-2xl border bg-card px-3">
          {CURRICULUM.map((m) => (
            <ModuleSection key={m.id} module={m} defaultOpen={m.id === openModule} onStart={onStart} />
          ))}
        </div>
      </section>

      {__APP_VERSION__ && (
        <footer className="text-center text-[11px] text-muted-foreground">
          versão <span className="font-mono tabular">{__APP_VERSION__}</span>
        </footer>
      )}
    </div>
  );
};
