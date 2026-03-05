import type { ReactionTrial } from "@/types/sessions";

/** Compute reaction time from signal and click timestamps */
export function computeReactionTime(goAt: number, clickAt: number): number {
  return clickAt - goAt;
}

/** Check if click was before the "go" signal */
export function isFalseStart(goAt: number, clickAt: number): boolean {
  return clickAt < goAt;
}

/** Generate random delay between min and max ms */
export function randomDelay(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/** Compute mean of valid (non-false-start) trials */
export function computeMean(trials: ReactionTrial[]): number {
  const valid = trials.filter((t) => !t.falseStart);
  if (valid.length === 0) return 0;
  return valid.reduce((sum, t) => sum + t.reactionTime, 0) / valid.length;
}

/** Compute median of valid trials */
export function computeMedian(trials: ReactionTrial[]): number {
  const valid = trials
    .filter((t) => !t.falseStart)
    .map((t) => t.reactionTime)
    .sort((a, b) => a - b);
  if (valid.length === 0) return 0;
  const mid = Math.floor(valid.length / 2);
  return valid.length % 2 !== 0
    ? valid[mid]
    : (valid[mid - 1] + valid[mid]) / 2;
}

/** Best (lowest) valid reaction time */
export function computeBest(trials: ReactionTrial[]): number {
  const valid = trials.filter((t) => !t.falseStart);
  if (valid.length === 0) return 0;
  return Math.min(...valid.map((t) => t.reactionTime));
}
