import type { FC } from "react";
import { RichText } from "@/components/common/RichText";
import { FAMOUS_GAMES, FAMOUS_TOPICS } from "@/content/famous";
import { FamousHeader } from "@/components/famous/FamousViewer";
import { goBack, navigate, paths } from "@/lib/router";

/** The famous games at `/famosas`, a section per idea, each in the order they were played. */
export const FamousList: FC = () => (
  <div className="flex h-full flex-col bg-background">
    <FamousHeader onBack={() => goBack(paths.home)} subtitle="Comentadas lance a lance" />
    <main className="mx-auto flex min-h-0 w-full max-w-[30rem] flex-1 flex-col gap-5 overflow-y-auto px-4 pb-6 pt-3">
      {FAMOUS_TOPICS.map((topic) => (
        <section key={topic.id} className="flex flex-col gap-2.5" aria-labelledby={`assunto-${topic.id}`} data-famous-topic={topic.id}>
          <h2 id={`assunto-${topic.id}`} className="font-display text-lg font-bold">
            {topic.title}
          </h2>
          {FAMOUS_GAMES.filter((g) => g.topic === topic.id).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => navigate(paths.famousGame(g.id))}
              className="flex w-full flex-col gap-0.5 rounded-2xl border bg-card px-3.5 py-3 text-left transition-colors hover:bg-accent"
              data-famous-id={g.id}
            >
              <span className="font-display text-base font-bold leading-tight">{g.title}</span>
              <span className="text-sm">
                {g.white} x {g.black}
              </span>
              <span className="text-xs text-muted-foreground">
                {g.place}, <span className="font-mono tabular">{g.year}</span> · <span className="font-mono tabular">{Math.ceil(g.moves.length / 2)}</span> lances
              </span>
              <RichText text={g.intro} className="pt-1.5 text-sm leading-snug text-muted-foreground" />
            </button>
          ))}
        </section>
      ))}
    </main>
  </div>
);
