import type { LessonDef, LessonMeta, ModuleDef, Screen } from "@/content/types";
import { lessonCoordenadas } from "@/content/lessons/m1-l1-coordenadas";
import { lessonCoresDiagonais } from "@/content/lessons/m1-l2-cores-diagonais";
import { lessonPosicaoInicial } from "@/content/lessons/m1-l3-posicao-inicial";
import { lessonJogandoDePretas } from "@/content/lessons/m1-l4-jogando-de-pretas";
import { lessonDesafioRelogio } from "@/content/lessons/m1-l5-desafio-relogio";
import { lessonBispo, lessonCavalo, lessonDama, lessonRei, lessonTorre } from "@/content/lessons/m2-pieces";
import { lessonPeao } from "@/content/lessons/m2-l6-peao";
import { lessonCapturarProteger } from "@/content/lessons/m3-l1-capturar-proteger";
import { lessonXeque } from "@/content/lessons/m3-l2-xeque";
import { lessonXequeMate } from "@/content/lessons/m3-l3-xeque-mate";
import { lessonAfogamento } from "@/content/lessons/m3-l4-afogamento";
import { lessonRoque } from "@/content/lessons/m3-l5-roque";
import { lessonPromocao } from "@/content/lessons/m3-l6-promocao";
import { lessonEnPassant } from "@/content/lessons/m3-l7-en-passant";
import { lessonNotacao, lessonTrocas, lessonValor } from "@/content/lessons/m4-valor-notacao";
import { lessonDetalhesNotacao, lessonSimbolos } from "@/content/lessons/m4-simbolos";
import { lessonCorredor, lessonDamaRei, lessonDuasTorres, lessonMateEm1, lessonPastor, lessonTorreRei } from "@/content/lessons/m5-mates";
import { lessonAmeaca, lessonCCT, lessonChecklist, lessonSoltas } from "@/content/lessons/m6-pensar";
import { lessonCentro, lessonDesenvolvimento, lessonErrosAbertura, lessonReiSeguro } from "@/content/lessons/m7-abertura";
import {
  lessonAtracao,
  lessonCravada,
  lessonDescoberto,
  lessonDesvio,
  lessonEspeto,
  lessonGarfo,
  lessonInterferencia,
  lessonIntermediario,
  lessonLiberacao,
  lessonPecaPresa,
  lessonRaioX,
  lessonRemocao,
  lessonXequeDuplo,
} from "@/content/lessons/m8-taticas";
import { lessonGambitoDama, lessonItaliana, lessonLondon, lessonPretasD4, lessonPretasE4 } from "@/content/lessons/m9-aberturas";
import { lessonEscocesa, lessonEspanhola, lessonGambitoRei, lessonPetrov } from "@/content/lessons/m9-abertas";
import { lessonCaroKann, lessonEscandinava, lessonFrancesa, lessonNajdorfDragao, lessonSiciliana } from "@/content/lessons/m9-semiabertas";
import { lessonEslava, lessonGrunfeld, lessonHolandesa, lessonIndiaRei, lessonInglesa, lessonNimzo } from "@/content/lessons/m9-fechadas";
import { lessonCasasFortes, lessonColunas, lessonEstrutura, lessonPecaBoaRuim, lessonPlano } from "@/content/lessons/m10-meio-jogo";
import { lessonLucena, lessonOposicao, lessonPhilidor, lessonQuadrado, lessonReiPeao } from "@/content/lessons/m11-finais";
import { lessonAvaliar, lessonFases, lessonIdeia, lessonOnline, lessonPartida } from "@/content/lessons/m12-partida";

/** How many times a lesson is drawn before giving up on a run with no repeated exercise. */
const DRAWS = 40;

/** Whether two screens of a run are the same exercise: its key names the exercise. */
export function repeats(screens: Screen[]): boolean {
  const keys = screens.flatMap((s) => ("key" in s ? [s.key] : []));
  return new Set(keys).size < keys.length;
}

/**
 * A fresh run of a lesson, with no exercise twice: each builder draws on its
 * own, so two of them can land on the same example, and a draw that repeats
 * one is thrown away. The validator reports a lesson that still repeats after
 * every draw.
 */
export function buildLesson(lesson: LessonDef): Screen[] {
  let screens = lesson.build();
  for (let draw = 1; draw < DRAWS && repeats(screens); draw++) screens = lesson.build();
  return screens;
}

function ready(lesson: LessonDef): LessonMeta {
  return { id: lesson.id, title: lesson.title, summary: lesson.summary, lesson };
}

/**
 * Full learning path. Lessons without `lesson` are listed as "em breve".
 * Order follows the usual progression of Lichess Learn/Practice and the
 * FIDE laws: board, pieces, rules, mates, thinking, openings, tactics,
 * strategy and endgames.
 */
export const CURRICULUM: ModuleDef[] = [
  {
    id: "m1",
    number: 1,
    title: "O tabuleiro",
    description: "Colunas, fileiras, cores, diagonais, onde cada peça começa e o tabuleiro de pretas.",
    lessons: [
      ready(lessonCoordenadas),
      ready(lessonCoresDiagonais),
      ready(lessonPosicaoInicial),
      ready(lessonJogandoDePretas),
      ready(lessonDesafioRelogio),
    ],
  },
  {
    id: "m2",
    number: 2,
    title: "Como as peças andam",
    description: "Cada peça, uma lição, com exercícios de caminho e captura.",
    lessons: [
      ready(lessonTorre),
      ready(lessonBispo),
      ready(lessonDama),
      ready(lessonRei),
      ready(lessonCavalo),
      ready(lessonPeao),
    ],
  },
  {
    id: "m3",
    number: 3,
    title: "Regras essenciais",
    description: "Capturar, proteger, xeque, mate, afogamento e lances especiais.",
    lessons: [
      ready(lessonCapturarProteger),
      ready(lessonXeque),
      ready(lessonXequeMate),
      ready(lessonAfogamento),
      ready(lessonRoque),
      ready(lessonPromocao),
      ready(lessonEnPassant),
    ],
  },
  {
    id: "m4",
    number: 4,
    title: "Valor das peças e notação",
    description: "Quanto vale cada peça, trocas, como ler e escrever lances e os símbolos do chess.com e do Lichess.",
    lessons: [
      ready(lessonValor),
      ready(lessonTrocas),
      ready(lessonNotacao),
      ready(lessonSimbolos),
      ready(lessonDetalhesNotacao),
    ],
  },
  {
    id: "m5",
    number: 5,
    title: "Primeiros mates",
    description: "Padrões de mate e como vencer com vantagem de material.",
    lessons: [
      ready(lessonMateEm1),
      ready(lessonCorredor),
      ready(lessonDamaRei),
      ready(lessonDuasTorres),
      ready(lessonTorreRei),
      ready(lessonPastor),
    ],
  },
  {
    id: "m6",
    number: 6,
    title: "Como pensar a cada lance",
    description: "Um checklist simples para não entregar peças e achar bons lances.",
    lessons: [
      ready(lessonAmeaca),
      ready(lessonCCT),
      ready(lessonSoltas),
      ready(lessonChecklist),
    ],
  },
  {
    id: "m7",
    number: 7,
    title: "Princípios de abertura",
    description: "Centro, desenvolvimento e rei seguro nos primeiros lances.",
    lessons: [
      ready(lessonCentro),
      ready(lessonDesenvolvimento),
      ready(lessonReiSeguro),
      ready(lessonErrosAbertura),
    ],
  },
  {
    id: "m8",
    number: 8,
    title: "Táticas",
    description: "Golpes que ganham material: garfo, cravada, espeto e outros.",
    lessons: [
      ready(lessonGarfo),
      ready(lessonCravada),
      ready(lessonEspeto),
      ready(lessonDescoberto),
      ready(lessonXequeDuplo),
      ready(lessonRemocao),
      ready(lessonDesvio),
      ready(lessonAtracao),
      ready(lessonPecaPresa),
      ready(lessonIntermediario),
      ready(lessonRaioX),
      ready(lessonInterferencia),
      ready(lessonLiberacao),
    ],
  },
  {
    id: "m9",
    number: 9,
    title: "Aberturas",
    description: "As aberturas mais famosas, lance a lance: por que jogar cada uma, as variantes e as armadilhas.",
    lessons: [
      ready(lessonItaliana),
      ready(lessonEspanhola),
      ready(lessonEscocesa),
      ready(lessonGambitoRei),
      ready(lessonPretasE4),
      ready(lessonPetrov),
      ready(lessonSiciliana),
      ready(lessonNajdorfDragao),
      ready(lessonFrancesa),
      ready(lessonCaroKann),
      ready(lessonEscandinava),
      ready(lessonGambitoDama),
      ready(lessonPretasD4),
      ready(lessonEslava),
      ready(lessonLondon),
      ready(lessonIndiaRei),
      ready(lessonNimzo),
      ready(lessonGrunfeld),
      ready(lessonHolandesa),
      ready(lessonInglesa),
    ],
  },
  {
    id: "m10",
    number: 10,
    title: "Meio-jogo",
    description: "Estrutura de peões, colunas abertas, casas fortes e planos.",
    lessons: [
      ready(lessonEstrutura),
      ready(lessonColunas),
      ready(lessonCasasFortes),
      ready(lessonPecaBoaRuim),
      ready(lessonPlano),
    ],
  },
  {
    id: "m11",
    number: 11,
    title: "Finais",
    description: "Rei e peão, oposição e os finais de torre que todo mundo usa.",
    lessons: [
      ready(lessonQuadrado),
      ready(lessonOposicao),
      ready(lessonReiPeao),
      ready(lessonLucena),
      ready(lessonPhilidor),
    ],
  },
  {
    id: "m12",
    number: 12,
    title: "Uma partida passo a passo",
    description: "Como uma partida anda, do primeiro lance ao fim, e como os jogadores falam dela.",
    lessons: [
      ready(lessonFases),
      ready(lessonIdeia),
      ready(lessonAvaliar),
      ready(lessonPartida),
      ready(lessonOnline),
    ],
  },
];

export interface LessonRef {
  module: ModuleDef;
  meta: LessonMeta;
  /** Position across the whole path (1-based within its module). */
  indexInModule: number;
}

export const ALL_LESSONS: LessonRef[] = CURRICULUM.flatMap((module) =>
  module.lessons.map((meta, i) => ({ module, meta, indexInModule: i + 1 })),
);

export function findLesson(id: string): LessonRef | undefined {
  return ALL_LESSONS.find((l) => l.meta.id === id);
}

export function lessonCode(ref: LessonRef): string {
  return `${ref.module.number}.${ref.indexInModule}`;
}
