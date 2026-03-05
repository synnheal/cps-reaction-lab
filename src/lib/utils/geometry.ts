/** Check if point (px, py) is inside circle at (cx, cy) with radius r */
export function isInsideCircle(
  px: number,
  py: number,
  cx: number,
  cy: number,
  r: number
): boolean {
  return (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
}

/** Clamp a position within bounds with padding */
export function clampToBounds(
  x: number,
  y: number,
  width: number,
  height: number,
  padding: number
): { x: number; y: number } {
  return {
    x: Math.max(padding, Math.min(x, width - padding)),
    y: Math.max(padding, Math.min(y, height - padding)),
  };
}
