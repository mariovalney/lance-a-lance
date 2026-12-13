import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** A rating change as shown: "+10", "-10", or "0" when nothing changed. */
export function formatDelta(delta: number): string {
  return delta > 0 ? `+${delta}` : String(delta)
}

/** Text colour of a rating change: green when it went up, red when down, grey when it did not move. */
export function deltaTone(delta: number): string {
  return delta > 0 ? "text-success" : delta < 0 ? "text-danger" : "text-muted-foreground"
}
