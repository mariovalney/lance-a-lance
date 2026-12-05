/** The computer never answers faster than this, so its move can be seen. */
export const MIN_THINK_MS = 350;

/** Resolves with `work`, but never sooner than `ms`. */
export async function atLeast<T>(ms: number, work: Promise<T>): Promise<T> {
  const [value] = await Promise.all([work, new Promise((r) => window.setTimeout(r, ms))]);
  return value;
}
