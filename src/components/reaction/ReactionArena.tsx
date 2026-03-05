"use client";

import { useState, useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { v4 as uuid } from "uuid";
import { useSettingsStore } from "@/stores/settings-store";
import { now } from "@/lib/engine/timing";
import {
  randomDelay,
  computeMean,
  computeMedian,
  computeBest,
} from "@/lib/engine/reaction";
import { saveReactionSession } from "@/lib/storage/sessions";
import type { ReactionTrial, ReactionSession } from "@/types/sessions";
import { ReactionResult } from "./ReactionResult";
import { Zap } from "lucide-react";

type Phase = "idle" | "waiting" | "ready" | "go" | "falseStart" | "done";

export function ReactionArena() {
  const t = useTranslations("reaction");
  const settings = useSettingsStore((s) => s.reaction);
  const [phase, setPhase] = useState<Phase>("idle");
  const [trials, setTrials] = useState<ReactionTrial[]>([]);
  const [currentTrial, setCurrentTrial] = useState(0);
  const [lastReaction, setLastReaction] = useState<number | null>(null);
  const [session, setSession] = useState<ReactionSession | null>(null);
  const goTimeRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);

  const startTrial = useCallback(() => {
    setPhase("waiting");
    const delay = randomDelay(settings.delayMin, settings.delayMax);
    timerRef.current = setTimeout(() => {
      goTimeRef.current = now();
      setPhase("go");
    }, delay);
  }, [settings.delayMin, settings.delayMax]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();

      if (phase === "idle" || phase === "done") {
        setTrials([]);
        setCurrentTrial(0);
        setSession(null);
        setLastReaction(null);
        startTrial();
        return;
      }

      if (phase === "waiting") {
        if (timerRef.current) clearTimeout(timerRef.current);
        setPhase("falseStart");
        const trial: ReactionTrial = {
          trialIndex: currentTrial,
          reactionTime: 0,
          falseStart: true,
        };
        setTrials((prev) => [...prev, trial]);
        return;
      }

      if (phase === "falseStart") {
        startTrial();
        return;
      }

      if (phase === "go") {
        const clickTime = now();
        const reactionTime = Math.round(clickTime - goTimeRef.current);
        setLastReaction(reactionTime);

        const trial: ReactionTrial = {
          trialIndex: currentTrial,
          reactionTime,
          falseStart: false,
        };

        const newTrials = [...trials, trial];
        setTrials(newTrials);

        const nextTrial = currentTrial + 1;
        if (nextTrial >= settings.trials) {
          const sess: ReactionSession = {
            id: uuid(),
            mode: "reaction",
            createdAt: Date.now(),
            trials: newTrials,
            mean: Math.round(computeMean(newTrials)),
            median: Math.round(computeMedian(newTrials)),
            best: Math.round(computeBest(newTrials)),
            suspicious: false,
          };
          setSession(sess);
          setPhase("done");
          saveReactionSession(sess);
        } else {
          setCurrentTrial(nextTrial);
          setPhase("ready");
          setTimeout(() => startTrial(), 1000);
        }
      }
    },
    [phase, currentTrial, trials, settings.trials, startTrial]
  );

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setPhase("idle");
    setTrials([]);
    setCurrentTrial(0);
    setLastReaction(null);
    setSession(null);
  };

  if (phase === "done" && session) {
    return <ReactionResult session={session} onReset={handleReset} />;
  }

  const config = {
    idle: {
      bg: "bg-card/50 border-border/60 backdrop-blur-sm",
      text: "text-muted-foreground",
    },
    waiting: {
      bg: "bg-gradient-to-br from-red-500 to-rose-600 border-red-400/50",
      text: "text-white",
    },
    go: {
      bg: "bg-gradient-to-br from-emerald-400 to-green-500 border-green-400/50",
      text: "text-white",
    },
    falseStart: {
      bg: "bg-gradient-to-br from-amber-400 to-yellow-500 border-yellow-400/50",
      text: "text-white",
    },
    ready: {
      bg: "bg-gradient-to-br from-blue-400 to-indigo-500 border-blue-400/50",
      text: "text-white",
    },
  }[phase === "done" ? "idle" : phase];

  const message =
    phase === "idle"
      ? t("clickToStart")
      : phase === "waiting"
        ? t("waitForGreen")
        : phase === "go"
          ? t("clickNow")
          : phase === "falseStart"
            ? t("tooSoon")
            : phase === "ready" && lastReaction
              ? `${lastReaction}ms`
              : "";

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Trial indicator */}
      {phase !== "idle" && (
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            {Array.from({ length: settings.trials }).map((_, i) => {
              const trial = trials.find((t) => !t.falseStart && t.trialIndex === i);
              const isCurrent = i === currentTrial;
              return (
                <div
                  key={i}
                  className={`h-2 w-8 rounded-full transition-all ${
                    trial
                      ? "bg-emerald-500"
                      : isCurrent
                        ? "bg-primary"
                        : "bg-muted"
                  }`}
                />
              );
            })}
          </div>
          <span className="text-sm font-medium text-muted-foreground tabular-nums">
            {currentTrial + 1}/{settings.trials}
          </span>
        </div>
      )}

      {/* Signal box */}
      <div
        onPointerDown={handlePointerDown}
        className={`flex h-[420px] w-full max-w-2xl cursor-pointer select-none items-center justify-center rounded-3xl border transition-all duration-200 ${config.bg}`}
        style={{ touchAction: "manipulation" }}
      >
        <div className="text-center">
          {phase === "idle" ? (
            <div className="space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10">
                <Zap className="h-8 w-8 text-emerald-500" />
              </div>
              <p className={`text-lg font-semibold ${config.text}`}>{message}</p>
            </div>
          ) : phase === "ready" && lastReaction ? (
            <div className="space-y-1">
              <p className="text-6xl font-bold tabular-nums text-white">{lastReaction}ms</p>
              <p className="text-white/70 text-sm">next trial starting...</p>
            </div>
          ) : (
            <p className={`text-3xl font-bold ${config.text} drop-shadow-sm`}>
              {message}
            </p>
          )}
        </div>
      </div>

      {/* Past trials */}
      {trials.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {trials.map((trial, i) => (
            <div
              key={i}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold tabular-nums ${
                trial.falseStart
                  ? "border border-amber-500/30 bg-amber-500/10 text-amber-500"
                  : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
              }`}
            >
              {trial.falseStart ? t("falseStart") : `${trial.reactionTime}ms`}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
