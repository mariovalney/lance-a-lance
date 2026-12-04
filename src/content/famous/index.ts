import { BOTVINNIK_CAPABLANCA } from "@/content/famous/botvinnik-capablanca-1938";
import { DEEP_BLUE } from "@/content/famous/deep-blue-kasparov-1997";
import { EVERGREEN } from "@/content/famous/evergreen-1852";
import { IMORTAL } from "@/content/famous/imortal-1851";
import { LASKER_THOMAS } from "@/content/famous/lasker-thomas-1912";
import { LEGAL } from "@/content/famous/legal-1750";
import { LEVITSKY } from "@/content/famous/levitsky-marshall-1912";
import { OPERA } from "@/content/famous/opera-1858";
import { RETI } from "@/content/famous/reti-1910";
import { ZUGZWANG } from "@/content/famous/samisch-nimzowitsch-1923";
import { SECULO } from "@/content/famous/seculo-1956";
import { STEINITZ } from "@/content/famous/steinitz-bardeleben-1895";
import type { FamousGame, FamousTopic } from "@/content/famous/types";

export const FAMOUS_GAMES: FamousGame[] = [
  LEGAL,
  IMORTAL,
  EVERGREEN,
  OPERA,
  STEINITZ,
  RETI,
  LEVITSKY,
  LASKER_THOMAS,
  ZUGZWANG,
  BOTVINNIK_CAPABLANCA,
  SECULO,
  DEEP_BLUE,
];

/** The list's sections, in the order the course teaches their idea. */
export const FAMOUS_TOPICS: { id: FamousTopic; title: string }[] = [
  { id: "desenvolvimento", title: "Desenvolvimento" },
  { id: "armadilhas", title: "Armadilhas de abertura" },
  { id: "xeques", title: "Xeque duplo e xeque descoberto" },
  { id: "ataque-ao-rei", title: "Ataque ao rei" },
  { id: "estrategia", title: "Estratégia" },
];

export const findFamous = (id: string): FamousGame | undefined => FAMOUS_GAMES.find((g) => g.id === id);
