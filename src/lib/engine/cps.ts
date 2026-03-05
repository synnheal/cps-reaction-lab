/** Compute CPS = totalClicks / durationSeconds */
export function computeCps(clicks: number, durationMs: number): number {
  if (durationMs <= 0) return 0;
  return clicks / (durationMs / 1000);
}

/**
 * Compute rolling CPS series from click timestamps.
 * Each point = clicks in that 250ms window / 0.25
 */
export function computeRollingCps(
  clickTimestamps: number[],
  startTime: number,
  endTime: number,
  windowMs: number = 250
): number[] {
  const series: number[] = [];
  let windowStart = startTime;

  while (windowStart < endTime) {
    const windowEnd = windowStart + windowMs;
    const clicksInWindow = clickTimestamps.filter(
      (t) => t >= windowStart && t < windowEnd
    ).length;
    series.push(clicksInWindow / (windowMs / 1000));
    windowStart = windowEnd;
  }

  return series;
}

/** Compute inter-click intervals from sorted timestamps */
export function computeIntervals(timestamps: number[]): number[] {
  const intervals: number[] = [];
  for (let i = 1; i < timestamps.length; i++) {
    intervals.push(timestamps[i] - timestamps[i - 1]);
  }
  return intervals;
}
