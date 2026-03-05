"use client";

import { useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { v4 as uuid } from "uuid";
import { useRunStore } from "@/stores/run-store";
import { useSettingsStore } from "@/stores/settings-store";
import { useRunTimer } from "@/hooks/useRunTimer";
import { now } from "@/lib/engine/timing";
import { computeCps, computeRollingCps, computeIntervals } from "@/lib/engine/cps";
import { analyzeClicks } from "@/lib/engine/anti-cheat";
import { saveCpsSession } from "@/lib/storage/sessions";
import type { CpsSession } from "@/types/sessions";
import { CpsResult } from "./CpsResult";
import { LiveGraph } from "@/components/charts/LiveGraph";
import { Mouse } from "lucide-react";

export function CpsArena() {
  const t = useTranslations("cps");
  const duration = useSettingsStore((s) => s.cps.duration);
  const {
    phase,
    startTime,
    elapsed,
    cpsSeries,
    setPhase,
    setStartTime,
    addClickTimestamp,
    incrementScore,
    addCpsPoint,
    score,
    reset,
  } = useRunStore();

  const sessionRef = useRef<CpsSession | null>(null);
  const lastCpsUpdateRef = useRef(0);

  const durationMs = duration * 1000;
  const timeLeft = Math.max(0, (durationMs - elapsed) / 1000);
  const progress = phase === "running" ? Math.min(elapsed / durationMs, 1) : 0;

  const handleFinish = useCallback(() => {
    const store = useRunStore.getState();
    const intervals = computeIntervals(store.clickTimestamps);
    const { suspicious, signals } = analyzeClicks(intervals);
    const totalDuration = store.elapsed;
    const cps = computeCps(store.clickTimestamps.length, totalDuration);
    const series = computeRollingCps(
      store.clickTimestamps,
      store.startTime,
      store.startTime + totalDuration
    );
    const peakCps = series.length > 0 ? Math.max(...series) : cps;

    const session: CpsSession = {
      id: uuid(),
      mode: "cps",
      createdAt: Date.now(),
      duration,
      totalClicks: store.clickTimestamps.length,
      cps: Math.round(cps * 100) / 100,
      peakCps: Math.round(peakCps * 100) / 100,
      cpsSeries: series,
      interClickIntervals: intervals,
      suspicious,
      suspiciousSignals: suspicious ? signals : undefined,
    };

    sessionRef.current = session;
    saveCpsSession(session);
  }, [duration]);

  useRunTimer(durationMs, (elapsedMs) => {
    const store = useRunStore.getState();
    if (elapsedMs - lastCpsUpdateRef.current >= 250) {
      const recentClicks = store.clickTimestamps.filter(
        (t) => t >= store.startTime + elapsedMs - 1000
      ).length;
      addCpsPoint(recentClicks);
      lastCpsUpdateRef.current = elapsedMs;
    }
  }, handleFinish);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      if (phase === "finished") return;

      if (phase === "idle") {
        const t = now();
        setStartTime(t);
        setPhase("running");
        addClickTimestamp(t);
        incrementScore();
        lastCpsUpdateRef.current = 0;
        return;
      }

      if (phase === "running") {
        addClickTimestamp(now());
        incrementScore();
      }
    },
    [phase, setStartTime, setPhase, addClickTimestamp, incrementScore]
  );

  const handleReset = () => {
    sessionRef.current = null;
    reset();
  };

  if (phase === "finished" && sessionRef.current) {
    return <CpsResult session={sessionRef.current} onReset={handleReset} />;
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Duration selector */}
      {phase === "idle" && (
        <div className="flex gap-1.5 rounded-xl bg-muted/50 p-1">
          {([5, 10, 15] as const).map((d) => (
            <button
              key={d}
              onClick={() => useSettingsStore.getState().updateCps({ duration: d })}
              className={`rounded-lg px-5 py-2 text-sm font-semibold transition-all ${
                duration === d
                  ? "bg-blue-500 text-white shadow-lg shadow-blue-500/25"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {d}s
            </button>
          ))}
        </div>
      )}

      {/* Timer + progress */}
      {phase === "running" && (
        <div className="flex flex-col items-center gap-2">
          <div className="font-mono text-5xl font-bold tabular-nums text-blue-500">
            {timeLeft.toFixed(1)}s
          </div>
          <div className="h-1 w-48 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-200"
              style={{ width: `${(1 - progress) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Click surface */}
      <div
        onPointerDown={handlePointerDown}
        className={`relative flex h-[420px] w-full max-w-2xl cursor-pointer select-none items-center justify-center overflow-hidden rounded-3xl border transition-all duration-150 ${
          phase === "running"
            ? "border-blue-500/30 bg-blue-500/5 active:scale-[0.98] active:bg-blue-500/10"
            : "border-border/60 bg-card/50 backdrop-blur-sm hover:border-blue-500/20 hover:bg-blue-500/5"
        }`}
        style={{ touchAction: "manipulation" }}
      >
        {/* Subtle gradient overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-blue-500/5" />

        <div className="relative text-center">
          {phase === "idle" ? (
            <div className="space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10">
                <Mouse className="h-8 w-8 text-blue-500" />
              </div>
              <p className="text-lg font-semibold text-muted-foreground">
                {t("clickHere")}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm font-medium uppercase tracking-wider text-blue-400/80">
                {t("clicking")}
              </p>
              <p className="text-7xl font-bold tabular-nums text-foreground animate-score-pop" key={score}>
                {score}
              </p>
              <p className="text-sm text-muted-foreground">
                {t("totalClicks").toLowerCase()}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Live graph */}
      {phase === "running" && cpsSeries.length > 1 && (
        <div className="w-full max-w-lg">
          <LiveGraph
            data={cpsSeries.slice(-60).map((v, i) => ({ index: i, value: v }))}
            label="CPS"
            color="oklch(0.65 0.2 260)"
          />
        </div>
      )}
    </div>
  );
}
