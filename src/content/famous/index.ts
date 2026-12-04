import { BOTVINNIK_CAPABLANCA } from "@/content/famous/botvinnik-capablanca-1938";
import { IMORTAL } from "@/content/famous/imortal-1851";
import { LASKER_THOMAS } from "@/content/famous/lasker-thomas-1912";
import { OPERA } from "@/content/famous/opera-1858";
import { RETI } from "@/content/famous/reti-1910";
import { SECULO } from "@/content/famous/seculo-1956";
import type { FamousGame, FamousTopic } from "@/content/famous/types";

export const FAMOUS_GAMES: FamousGame[] = [IMORTAL, OPERA, RETI, LASKER_THOMAS, BOTVINNIK_CAPABLANCA, SECULO];

/** The list's sections, in the order the course teaches their idea. */
export const FAMOUS_TOPICS: { id: FamousTopic; title: string }[] = [
  { id: "desenvolvimento", title: "Desenvolvimento" },
  { id: "xeques", title: "Xeque duplo e xeque descoberto" },
  { id: "peao-passado", title: "Peão passado" },
];

export const findFamous = (id: string): FamousGame | undefined => FAMOUS_GAMES.find((g) => g.id === id);
