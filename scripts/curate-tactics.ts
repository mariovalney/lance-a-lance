/*
 * The lesson pools for the tactics the Lichess dump pass did not cover, taken
 * from the trainer's own puzzles (src/content/data/trainer.json, Lichess CC0)
 * up to rating 1500 and three moves of the player. Merges them into
 * src/content/data/puzzles.json, keeping the themes already there.
 *
 *   npx tsx scripts/curate-tactics.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";

interface TrainerPuzzle { i: string; f: string; l: string; m: string; r: number; t: number[] }
interface LessonPuzzle { id: string; fen: string; last: string; line: string[]; rating: number; mate: boolean }

const MAX_RATING = 1500;
const MAX_PLIES = 5;
// Smallest pools first, so a puzzle tagged with two of these goes where it is needed most.
const THEMES = ["trappedPiece", "intermezzo", "interference", "clearance", "xRayAttack", "attraction"];

const trainer = JSON.parse(readFileSync("src/content/data/trainer.json", "utf8")) as { themes: string[]; puzzles: TrainerPuzzle[] };
const out = JSON.parse(readFileSync("src/content/data/puzzles.json", "utf8")) as Record<string, LessonPuzzle[]>;
for (const theme of THEMES) delete out[theme];
const used = new Set(Object.values(out).flatMap((list) => list.map((p) => p.id)));

for (const theme of THEMES) {
  const index = trainer.themes.indexOf(theme);
  const picked: LessonPuzzle[] = [];
  const candidates = trainer.puzzles.filter((p) => p.t.includes(index) && p.r <= MAX_RATING).sort((a, b) => a.r - b.r);
  for (const p of candidates) {
    const line = p.m.split(" ");
    if (line.length > MAX_PLIES || used.has(p.i)) continue;
    const g = new Chess(p.f);
    try {
      for (const m of line) g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] as never });
    } catch {
      continue;
    }
    picked.push({ id: p.i, fen: p.f, last: p.l, line, rating: p.r, mate: g.isCheckmate() });
    used.add(p.i);
  }
  out[theme] = picked;
  console.log(theme, picked.length, picked.length ? `${picked[0].rating}-${picked[picked.length - 1].rating}` : "");
}
writeFileSync("src/content/data/puzzles.json", JSON.stringify(out));
