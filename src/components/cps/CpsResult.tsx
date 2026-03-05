"use client";

import { useTranslations } from "next-intl";
import type { CpsSession } from "@/types/sessions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LiveGraph } from "@/components/charts/LiveGraph";
import { RotateCcw, AlertTriangle } from "lucide-react";

interface CpsResultProps {
  session: CpsSession;
  onReset: () => void;
}

export function CpsResult({ session, onReset }: CpsResultProps) {
  const t = useTranslations("cps");
  const tAc = useTranslations("antiCheat");

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Hero stat */}
      <div className="text-center space-y-2">
        <p className="text-sm font-medium uppercase tracking-wider text-blue-400">{t("result")}</p>
        <div className="text-7xl font-bold tabular-nums bg-gradient-to-b from-blue-400 to-blue-600 bg-clip-text text-transparent">
          {session.cps}
        </div>
        <p className="text-muted-foreground">{t("cps")}</p>
      </div>

      {/* Stats grid */}
      <div className="grid w-full max-w-sm grid-cols-3 gap-3">
        {[
          { label: t("peakCps"), value: session.peakCps.toString(), unit: "cps" },
          { label: t("totalClicks"), value: session.totalClicks.toString(), unit: "" },
          { label: t("duration"), value: session.duration.toString(), unit: "s" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
            <p className="text-2xl font-bold tabular-nums">
              {stat.value}
              <span className="text-sm font-normal text-muted-foreground">{stat.unit}</span>
            </p>
          </div>
        ))}
      </div>

      {session.suspicious && (
        <div className="flex items-start gap-3 w-full max-w-sm rounded-xl border border-orange-500/30 bg-orange-500/5 p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-orange-500 mt-0.5" />
          <div>
            <p className="font-semibold text-orange-500">{tAc("suspicious")}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{tAc("explanation")}</p>
          </div>
        </div>
      )}

      {session.cpsSeries.length > 1 && (
        <div className="w-full max-w-sm">
          <LiveGraph
            data={session.cpsSeries.map((v, i) => ({ index: i, value: v }))}
            label="CPS"
            color="oklch(0.65 0.2 260)"
          />
        </div>
      )}

      <Button onClick={onReset} variant="outline" size="lg" className="gap-2">
        <RotateCcw className="h-4 w-4" />
        {t("tryAgain")}
      </Button>
    </div>
  );
}
