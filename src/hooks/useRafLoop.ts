"use client";

import { useEffect, useRef, useCallback } from "react";

/**
 * Calls `callback` on every requestAnimationFrame while `active` is true.
 * Optionally throttle to `intervalMs` minimum between calls.
 */
export function useRafLoop(
  callback: (dt: number) => void,
  active: boolean,
  intervalMs: number = 0
) {
  const rafRef = useRef<number>(0);
  const lastCallRef = useRef<number>(0);
  const cbRef = useRef(callback);
  cbRef.current = callback;

  const loop = useCallback(
    (time: number) => {
      if (intervalMs > 0) {
        if (time - lastCallRef.current >= intervalMs) {
          cbRef.current(time - lastCallRef.current);
          lastCallRef.current = time;
        }
      } else {
        cbRef.current(time - lastCallRef.current);
        lastCallRef.current = time;
      }
      rafRef.current = requestAnimationFrame(loop);
    },
    [intervalMs]
  );

  useEffect(() => {
    if (active) {
      lastCallRef.current = performance.now();
      rafRef.current = requestAnimationFrame(loop);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, loop]);
}
