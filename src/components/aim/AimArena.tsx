"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useTranslations } from "next-intl";
import { v4 as uuid } from "uuid";
import { useSettingsStore } from "@/stores/settings-store";
import { now } from "@/lib/engine/timing";
import { isHit, spawnTarget, computeAccuracy, computeHitsPerSecond } from "@/lib/engine/aim";
import { saveAimSession } from "@/lib/storage/sessions";
import type { AimSession } from "@/types/sessions";
import { AimResult } from "./AimResult";
import { LiveGraph } from "@/components/charts/LiveGraph";
import { Target } from "lucide-react";

type Phase = "idle" | "running" | "finished";

export function AimArena() {
  const t = useTranslations("aim");
  const settings = useSettingsStore((s) => s.aim);
  const [phase, setPhase] = useState<Phase>("idle");
  const [target, setTarget] = useState({ x: 200, y: 150 });
  const [targetKey, setTargetKey] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [tthSeries, setTthSeries] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(settings.duration);
  const [targetsRemaining, setTargetsRemaining] = useState(settings.targetCount);
  const [session, setSession] = useState<AimSession | null>(null);

  const arenaRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef(0);
  const targetSpawnRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval>>(null);
  const totalClicksRef = useRef(0);

  // Build session on finish
  useEffect(() => {
    if (phase !== "finished") return;

    const elapsed = now() - startTimeRef.current;
    const acc = computeAccuracy(hits, hits + misses);
    const hps = computeHitsPerSecond(hits, elapsed);
    const avgTth =
      tthSeries.length > 0
        ? tthSeries.reduce((s, v) => s + v, 0) / tthSeries.length
        : 0;

    const sess: AimSession = {
      id: uuid(),
      mode: "aim",
      aimMode: settings.mode,
      createdAt: Date.now(),
      duration: settings.mode === "timed" ? settings.duration : 0,
      targetCount: settings.mode === "targets" ? settings.targetCount : hits + misses,
      hits,
      misses,
      accuracy: Math.round(acc * 100) / 100,
      avgTimeToHit: Math.round(avgTth),
      bestStreak,
      hitsPerSecond: Math.round(hps * 100) / 100,
      timeToHitSeries: tthSeries,
      suspicious: false,
    };

    setSession(sess);
    saveAimSession(sess);
  }, [phase, hits, misses, bestStreak, tthSeries, settings]);

  const startGame = useCallback(() => {
    setHits(0);
    setMisses(0);
    setStreak(0);
    setBestStreak(0);
    setTthSeries([]);
    setSession(null);
    totalClicksRef.current = 0;
    startTimeRef.current = now();
    setPhase("running");
    setTargetsRemaining(settings.targetCount);
    setTimeLeft(settings.duration);

    if (arenaRef.current) {
      const rect = arenaRef.current.getBoundingClientRect();
      const pos = spawnTarget(rect.width, rect.height, settings.targetSize);
      setTarget(pos);
      setTargetKey((k) => k + 1);
      targetSpawnRef.current = now();
    }

    if (settings.mode === "timed") {
      const interval = setInterval(() => {
        const elapsed = (now() - startTimeRef.current) / 1000;
        const remaining = Math.max(0, settings.duration - elapsed);
        setTimeLeft(Math.ceil(remaining));
        if (remaining <= 0) {
          clearInterval(interval);
          setPhase("finished");
        }
      }, 100);
      timerRef.current = interval;
    }
  }, [settings]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();

      if (phase === "idle") {
        startGame();
        return;
      }

      if (phase !== "running" || !arenaRef.current) return;

      totalClicksRef.current++;
      const rect = arenaRef.current.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;

      if (isHit(cx, cy, target.x, target.y, settings.targetSize)) {
        const tth = now() - targetSpawnRef.current;
        setHits((h) => h + 1);
        setStreak((s) => {
          const ns = s + 1;
          setBestStreak((bs) => Math.max(bs, ns));
          return ns;
        });
        setTthSeries((prev) => [...prev, Math.round(tth)]);

        if (settings.mode === "targets") {
          setTargetsRemaining((r) => {
            if (r - 1 <= 0) {
              setPhase("finished");
              return 0;
            }
            return r - 1;
          });
        }

        const pos = spawnTarget(rect.width, rect.height, settings.targetSize, target.x, target.y);
        setTarget(pos);
        setTargetKey((k) => k + 1);
        targetSpawnRef.current = now();
      } else {
        setMisses((m) => m + 1);
        setStreak(0);
      }
    },
    [phase, target, settings, startGame]
  );

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase("idle");
    setHits(0);
    setMisses(0);
    setStreak(0);
    setBestStreak(0);
    setTthSeries([]);
    setSession(null);
  };

  if (phase === "finished" && session) {
    return <AimResult session={session} onReset={handleReset} />;
  }

  const accuracy = hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 0;

  return (
    <div className="flex flex-col items-center gap-5">
      {/* HUD */}
      {phase === "running" && (
        <div className="flex w-full max-w-2xl items-center justify-between rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm px-5 py-2.5">
          <HudStat label={t("hits")} value={hits} color="text-emerald-500" />
          <HudStat label={t("accuracy")} value={`${accuracy}%`} color="text-blue-500" />
          <HudStat label={t("streak")} value={streak} color="text-amber-500" />
          {settings.mode === "timed" ? (
            <HudStat label={t("timeLeft")} value={`${timeLeft}s`} color="text-rose-500" />
          ) : (
            <HudStat label={t("remaining")} value={targetsRemaining} color="text-rose-500" />
          )}
        </div>
      )}

      {/* Mode selector */}
      {phase === "idle" && (
        <div className="flex gap-1.5 rounded-xl bg-muted/50 p-1">
          <button
            onClick={() => useSettingsStore.getState().updateAim({ mode: "timed" })}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              settings.mode === "timed"
                ? "bg-rose-500 text-white shadow-lg shadow-rose-500/25"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            {t("timed")} ({settings.duration}s)
          </button>
          <button
            onClick={() => useSettingsStore.getState().updateAim({ mode: "targets" })}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              settings.mode === "targets"
                ? "bg-rose-500 text-white shadow-lg shadow-rose-500/25"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            {t("targets")} ({settings.targetCount})
          </button>
        </div>
      )}

      {/* Arena */}
      <div
        ref={arenaRef}
        onPointerDown={handlePointerDown}
        className={`relative w-full max-w-2xl select-none overflow-hidden rounded-3xl border transition-all ${
          phase === "running"
            ? "h-[500px] cursor-crosshair border-rose-500/20 bg-card/30"
            : "h-[420px] cursor-pointer border-border/60 bg-card/50 backdrop-blur-sm hover:border-rose-500/20 hover:bg-rose-500/5"
        }`}
        style={{ touchAction: "manipulation" }}
      >
        {/* Crosshair grid lines */}
        {phase === "running" && (
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-x-0 top-1/2 h-px bg-foreground/5" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-foreground/5" />
          </div>
        )}

        {phase === "idle" && (
          <div className="flex h-full flex-col items-center justify-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10">
              <Target className="h-8 w-8 text-rose-500" />
            </div>
            <p className="text-lg font-semibold text-muted-foreground">
              {t("clickToStart")}
            </p>
          </div>
        )}

        {phase === "running" && (
          <div
            key={targetKey}
            className="absolute animate-target-appear"
            style={{
              left: target.x - settings.targetSize,
              top: target.y - settings.targetSize,
              width: settings.targetSize * 2,
              height: settings.targetSize * 2,
            }}
          >
            {/* Outer ring */}
            <div className="absolute inset-0 rounded-full bg-rose-500/20" />
            {/* Middle ring */}
            <div className="absolute inset-[20%] rounded-full bg-rose-500/40" />
            {/* Inner circle */}
            <div className="absolute inset-[40%] rounded-full bg-rose-500 shadow-lg shadow-rose-500/40" />
          </div>
        )}
      </div>

      {/* Live graph */}
      {phase === "running" && tthSeries.length > 1 && (
        <div className="w-full max-w-2xl">
          <LiveGraph
            data={tthSeries.slice(-30).map((v, i) => ({ index: i, value: v }))}
            label="TTH (ms)"
            color="oklch(0.65 0.22 25)"
          />
        </div>
      )}
    </div>
  );
}

function HudStat({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="text-center">
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`text-lg font-bold tabular-nums ${color}`}>{value}</p>
    </div>
  );
}
