/**
 * How strong the friendly opponent plays, picked on the modes screen for all
 * four. The same search at different depths: Fácil sees only its own move and
 * now and then plays one at random, Médio also sees the reply, Difícil goes as
 * deep as its time allows.
 */
export type FriendlyLevelId = "facil" | "medio" | "dificil";

export interface FriendlyLevel {
  id: FriendlyLevelId;
  name: string;
  /** How many moves ahead the search looks, its own included. */
  depth: number;
  /** Chance of a random legal move instead of the searched one. */
  randomMove: number;
}

export const FRIENDLY_LEVELS: readonly FriendlyLevel[] = [
  { id: "facil", name: "Fácil", depth: 1, randomMove: 0.2 },
  { id: "medio", name: "Médio", depth: 2, randomMove: 0 },
  { id: "dificil", name: "Difícil", depth: 6, randomMove: 0 },
];

/** The level saved on the device, Médio when there is none. */
export function friendlyLevel(id: string | undefined): FriendlyLevel {
  return FRIENDLY_LEVELS.find((l) => l.id === id) ?? FRIENDLY_LEVELS[1];
}
