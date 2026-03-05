"use client";

import { useCallback } from "react";
import { useRunStore } from "@/stores/run-store";
import { useRafLoop } from "./useRafLoop";
import { now } from "@/lib/engine/timing";

/**
 * Updates elapsed time in the run store while phase is "running".
 * Calls `onTick` every ~250ms and `onFinish` when time limit is reached.
 */
export function useRunTimer(
  durationMs: number,
  onTick?: (elapsedMs: number) => void,
  onFinish?: () => void
) {
  const phase = useRunStore((s) => s.phase);
  const startTime = useRunStore((s) => s.startTime);
  const setElapsed = useRunStore((s) => s.setElapsed);
  const setPhase = useRunStore((s) => s.setPhase);

  const tick = useCallback(() => {
    const elapsed = now() - startTime;
    setElapsed(elapsed);
    onTick?.(elapsed);

    if (durationMs > 0 && elapsed >= durationMs) {
      setPhase("finished");
      onFinish?.();
    }
  }, [startTime, durationMs, setElapsed, setPhase, onTick, onFinish]);

  useRafLoop(tick, phase === "running", 250);
}
