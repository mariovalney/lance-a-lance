import type { FC } from "react";
import { ChevronRight } from "lucide-react";
import { RichText } from "@/components/common/RichText";
import { FAMOUS_GAMES, FAMOUS_TOPICS } from "@/content/famous";
import { FamousHeader } from "@/components/famous/FamousViewer";
import { goBack, navigate, paths } from "@/lib/router";

const titles = new Intl.ListFormat("pt-BR", { type: "conjunction" });

/** The topics at `/famosas`, in the order the course teaches them, each naming its games. */
export const FamousTopics: FC = () => (
  <div className="flex h-full flex-col bg-background">
    <FamousHeader onBack={() => goBack(paths.home)} subtitle="Comentadas lance a lance" />
    <main className="mx-auto flex min-h-0 w-full max-w-[30rem] flex-1 flex-col gap-2.5 overflow-y-auto px-4 pb-6 pt-3">
      {FAMOUS_TOPICS.map((topic) => {
        const games = FAMOUS_GAMES.filter((g) => g.topic === topic.id);
        return (
          <button
            key={topic.id}
            type="button"
            onClick={() => navigate(paths.famousTopic(topic.id))}
            className="flex w-full items-center gap-3 rounded-2xl border bg-card px-3.5 py-3 text-left transition-colors hover:bg-accent"
            data-famous-topic={topic.id}
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-display text-base font-bold leading-tight">{topic.title}</span>
              <span className="text-sm text-muted-foreground">{titles.format(games.map((g) => g.title))}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
          </button>
        );
      })}
    </main>
  </div>
);

/** The games of one topic at `/famosas/<topic>`, in the order they were played, each with its description. */
export const FamousList: FC<{ topic: (typeof FAMOUS_TOPICS)[number] }> = ({ topic }) => (
  <div className="flex h-full flex-col bg-background">
    <FamousHeader onBack={() => goBack(paths.famous)} subtitle={topic.title} />
    <main className="mx-auto flex min-h-0 w-full max-w-[30rem] flex-1 flex-col gap-2.5 overflow-y-auto px-4 pb-6 pt-3" data-famous-list={topic.id}>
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
    </main>
  </div>
);
