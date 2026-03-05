"use client";

import { useTranslations } from "next-intl";
import type { ReactionSession } from "@/types/sessions";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

interface ReactionResultProps {
  session: ReactionSession;
  onReset: () => void;
}

export function ReactionResult({ session, onReset }: ReactionResultProps) {
  const t = useTranslations("reaction");

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Hero stat */}
      <div className="text-center space-y-2">
        <p className="text-sm font-medium uppercase tracking-wider text-emerald-400">{t("result")}</p>
        <div className="text-7xl font-bold tabular-nums bg-gradient-to-b from-emerald-400 to-green-600 bg-clip-text text-transparent">
          {session.mean}
        </div>
        <p className="text-muted-foreground">{t("mean")} (ms)</p>
      </div>

      {/* Stats */}
      <div className="grid w-full max-w-xs grid-cols-2 gap-3">
        <div className="rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm p-3 text-center">
          <p className="text-xs text-muted-foreground mb-1">{t("median")}</p>
          <p className="text-2xl font-bold tabular-nums">{session.median}<span className="text-sm font-normal text-muted-foreground">ms</span></p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm p-3 text-center">
          <p className="text-xs text-muted-foreground mb-1">{t("best")}</p>
          <p className="text-2xl font-bold tabular-nums">{session.best}<span className="text-sm font-normal text-muted-foreground">ms</span></p>
        </div>
      </div>

      {/* Individual trials */}
      <div className="w-full max-w-xs space-y-1.5">
        {session.trials.map((trial, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-lg bg-muted/30 px-4 py-2.5 text-sm"
          >
            <span className="text-muted-foreground">{t("trial")} {i + 1}</span>
            <span
              className={`font-semibold tabular-nums ${
                trial.falseStart ? "text-amber-500" : "text-foreground"
              }`}
            >
              {trial.falseStart ? t("falseStart") : `${trial.reactionTime}ms`}
            </span>
          </div>
        ))}
      </div>

      <Button onClick={onReset} variant="outline" size="lg" className="gap-2">
        <RotateCcw className="h-4 w-4" />
        {t("tryAgain")}
      </Button>
    </div>
  );
}
