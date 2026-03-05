/** Check if click at (cx, cy) hits a circle at (tx, ty) with given radius */
export function isHit(
  cx: number,
  cy: number,
  tx: number,
  ty: number,
  radius: number
): boolean {
  const dx = cx - tx;
  const dy = cy - ty;
  return dx * dx + dy * dy <= radius * radius;
}

/** Spawn a target position within bounds, not too close to edges */
export function spawnTarget(
  areaWidth: number,
  areaHeight: number,
  radius: number,
  prevX?: number,
  prevY?: number
): { x: number; y: number } {
  const padding = radius + 10;
  const minDistance = radius * 3; // don't spawn too close to previous

  let x: number, y: number;
  let attempts = 0;

  do {
    x = padding + Math.random() * (areaWidth - padding * 2);
    y = padding + Math.random() * (areaHeight - padding * 2);
    attempts++;
  } while (
    attempts < 50 &&
    prevX !== undefined &&
    prevY !== undefined &&
    Math.hypot(x - prevX, y - prevY) < minDistance
  );

  return { x, y };
}

/** Compute accuracy percentage */
export function computeAccuracy(hits: number, total: number): number {
  if (total === 0) return 0;
  return (hits / total) * 100;
}

/** Compute hits per second */
export function computeHitsPerSecond(
  hits: number,
  durationMs: number
): number {
  if (durationMs <= 0) return 0;
  return hits / (durationMs / 1000);
}
