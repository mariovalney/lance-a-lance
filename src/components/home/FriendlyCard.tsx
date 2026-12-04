import type { FC } from "react";
import { Dices } from "lucide-react";
import { Button } from "@/components/ui/button";

export const FriendlyCard: FC<{ onOpen: () => void }> = ({ onOpen }) => (
  <section className="flex items-center gap-3 rounded-2xl border bg-card p-3.5" aria-label="Amistoso">
    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-success-soft text-success" aria-hidden>
      <Dices className="h-5 w-5" />
    </div>
    <div className="flex min-w-0 flex-1 flex-col">
      <span className="font-display text-base font-bold leading-tight">Amistoso</span>
      <span className="text-sm text-muted-foreground">Modos diferentes, só por diversão</span>
    </div>
    <Button onClick={onOpen} className="h-10 shrink-0 rounded-xl px-4 font-bold">
      Jogar
    </Button>
  </section>
);
