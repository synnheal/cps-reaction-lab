"use client";

import { useTranslations } from "next-intl";
import type { AimSession } from "@/types/sessions";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

interface AimResultProps {
  session: AimSession;
  onReset: () => void;
}

export function AimResult({ session, onReset }: AimResultProps) {
  const t = useTranslations("aim");

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Hero stat */}
      <div className="text-center space-y-2">
        <p className="text-sm font-medium uppercase tracking-wider text-rose-400">{t("result")}</p>
        <div className="text-7xl font-bold tabular-nums bg-gradient-to-b from-rose-400 to-red-600 bg-clip-text text-transparent">
          {session.accuracy}%
        </div>
        <p className="text-muted-foreground">{t("accuracy")}</p>
      </div>

      {/* Stats grid */}
      <div className="grid w-full max-w-md grid-cols-3 gap-3">
        {[
          { label: t("hits"), value: session.hits.toString() },
          { label: t("misses"), value: session.misses.toString() },
          { label: t("avgTth"), value: `${session.avgTimeToHit}ms` },
          { label: t("hitsPerSec"), value: session.hitsPerSecond.toString() },
          { label: t("bestStreak"), value: session.bestStreak.toString() },
          { label: t("mode"), value: session.aimMode === "timed" ? `${session.duration}s` : `${session.targetCount} tgt` },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
            <p className="text-xl font-bold tabular-nums">{stat.value}</p>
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
