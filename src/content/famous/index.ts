import { BOTVINNIK_CAPABLANCA } from "@/content/famous/botvinnik-capablanca-1938";
import { IMORTAL } from "@/content/famous/imortal-1851";
import { LASKER_THOMAS } from "@/content/famous/lasker-thomas-1912";
import { OPERA } from "@/content/famous/opera-1858";
import { RETI } from "@/content/famous/reti-1910";
import { SECULO } from "@/content/famous/seculo-1956";
import type { FamousGame } from "@/content/famous/types";

export const FAMOUS_GAMES: FamousGame[] = [IMORTAL, OPERA, RETI, LASKER_THOMAS, BOTVINNIK_CAPABLANCA, SECULO];

export const findFamous = (id: string): FamousGame | undefined => FAMOUS_GAMES.find((g) => g.id === id);
