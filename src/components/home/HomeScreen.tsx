import type { FC } from "react";
import { StatsHeader } from "@/components/home/StatsHeader";
import { PuzzleCard } from "@/components/home/PuzzleCard";
import { GameCard } from "@/components/home/GameCard";
import { LearnCard } from "@/components/home/LearnCard";
import { FriendlyCard } from "@/components/home/FriendlyCard";
import { navigate, paths } from "@/lib/router";

export const HomeScreen: FC = () => (
  <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-4 px-4 pb-10">
    <StatsHeader />
    <div className="flex flex-col gap-3">
      <PuzzleCard onOpen={() => navigate(paths.trainer)} />
      <GameCard onOpen={() => navigate(paths.game)} />
      <LearnCard onOpen={() => navigate(paths.learn)} />
      <FriendlyCard onOpen={() => navigate(paths.friendly)} />
    </div>

    {__APP_VERSION__ && (
      <footer className="pt-1 text-center text-[11px] text-muted-foreground">
        versão <span className="font-mono tabular">{__APP_VERSION__}</span>
      </footer>
    )}
  </div>
);
