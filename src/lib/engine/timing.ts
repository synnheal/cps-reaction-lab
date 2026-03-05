/** High-resolution timestamp in ms */
export function now(): number {
  return performance.now();
}

/** Duration between two performance.now() timestamps in ms */
export function duration(start: number, end: number): number {
  return end - start;
}

/** Format ms as seconds with 1 decimal */
export function formatMs(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

/** Format seconds as MM:SS */
export function formatSeconds(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}:${s.toString().padStart(2, "0")}` : `${s}s`;
}
