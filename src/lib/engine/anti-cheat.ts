import type { SuspiciousSignals } from "@/types/sessions";

/** Compute mean of an array */
function mean(arr: number[]): number {
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

/** Compute standard deviation */
function stddev(arr: number[]): number {
  const m = mean(arr);
  return Math.sqrt(arr.reduce((s, v) => s + (v - m) ** 2, 0) / arr.length);
}

/**
 * Analyze inter-click intervals for suspicious patterns.
 * Returns signals and whether the session is flagged suspicious.
 */
export function analyzeClicks(intervals: number[]): {
  suspicious: boolean;
  signals: SuspiciousSignals;
} {
  if (intervals.length < 5) {
    return {
      suspicious: false,
      signals: {
        coefficientOfVariation: 1,
        minInterval: Infinity,
        percentBelowThreshold: 0,
        patternScore: 0,
      },
    };
  }

  const m = mean(intervals);
  const sd = stddev(intervals);
  const cv = m > 0 ? sd / m : 1;

  // Percent of intervals below 60ms (humanly very difficult to sustain)
  const threshold = 60;
  const belowThreshold = intervals.filter((i) => i < threshold).length;
  const percentBelow = (belowThreshold / intervals.length) * 100;

  // Simple pattern score: sliding window autocorrelation
  // Check how many consecutive intervals are within 5ms of each other
  let patternCount = 0;
  for (let i = 1; i < intervals.length; i++) {
    if (Math.abs(intervals[i] - intervals[i - 1]) < 5) {
      patternCount++;
    }
  }
  const patternScore = patternCount / (intervals.length - 1);

  const signals: SuspiciousSignals = {
    coefficientOfVariation: cv,
    minInterval: Math.min(...intervals),
    percentBelowThreshold: percentBelow,
    patternScore,
  };

  // Flag if: very low variance AND high pattern score OR many impossible intervals
  const suspicious =
    (cv < 0.08 && patternScore > 0.7) || percentBelow > 50;

  return { suspicious, signals };
}
