import { useEffect, type FC } from "react";
import { CloudOff, Dices, Landmark, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/useAuth";
import { useProgress } from "@/lib/progress/useProgress";
import { navigate, paths } from "@/lib/router";

/**
 * The server answered from this browser before and does not answer now.
 * Progress lives in the account, so none of it shows until it does; what runs
 * in the browser alone is offered meanwhile.
 */
export const OfflineScreen: FC = () => {
  const { retry } = useAuth();
  const { state } = useProgress();

  // Back online: try the server again without waiting for the button. Only
  // here, never in a game, which would be lost.
  useEffect(() => {
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [retry]);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[24rem] flex-col justify-center gap-6 px-4 py-10 text-center">
      <div className="flex flex-col items-center gap-3">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-muted text-muted-foreground" aria-hidden>
          <CloudOff className="h-8 w-8" />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[1.5rem] font-extrabold leading-none tracking-tight">Sem conexão</h1>
          <p className="text-sm text-muted-foreground">
            Seu progresso está guardado na sua conta. Enquanto a conexão não volta, você pode jogar, sem salvar e sem rating.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Button variant="outline" className="h-11 justify-start gap-3 rounded-xl font-bold" onClick={() => navigate(paths.game)}>
          <Swords className="!h-5 !w-5" aria-hidden /> {state.games.current ? "Continuar a partida" : "Jogar contra o computador"}
        </Button>
        <Button variant="outline" className="h-11 justify-start gap-3 rounded-xl font-bold" onClick={() => navigate(paths.friendly)}>
          <Dices className="!h-5 !w-5" aria-hidden /> Amistoso
        </Button>
        <Button variant="outline" className="h-11 justify-start gap-3 rounded-xl font-bold" onClick={() => navigate(paths.famous)}>
          <Landmark className="!h-5 !w-5" aria-hidden /> Partidas famosas
        </Button>
      </div>
      <Button className="h-11 rounded-xl font-bold" onClick={retry}>
        Tentar de novo
      </Button>
    </div>
  );
};
