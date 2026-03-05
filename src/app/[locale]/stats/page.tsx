"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getAllSessions, clearAllSessions, deleteSession } from "@/lib/storage/sessions";
import type { Session, CpsSession, ReactionSession, AimSession } from "@/types/sessions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Mouse, Zap, Target, BarChart3 } from "lucide-react";

const modeConfig = {
  cps: { icon: Mouse, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  reaction: { icon: Zap, color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  aim: { icon: Target, color: "text-rose-500", bg: "bg-rose-500/10", border: "border-rose-500/20" },
};

function sessionScore(s: Session): string {
  switch (s.mode) {
    case "cps": return `${(s as CpsSession).cps} CPS`;
    case "reaction": return `${(s as ReactionSession).mean}ms`;
    case "aim": return `${(s as AimSession).accuracy}%`;
  }
}

export default function StatsPage() {
  const t = useTranslations("stats");
  const tAc = useTranslations("antiCheat");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllSessions().then((s) => {
      setSessions(s);
      setLoading(false);
    });
  }, []);

  const handleDelete = async (id: string, mode: string) => {
    await deleteSession(id, mode);
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleClearAll = async () => {
    await clearAllSessions();
    setSessions([]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex w-full max-w-2xl items-center justify-between">
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        {sessions.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleClearAll} className="gap-2 text-destructive hover:text-destructive">
            <Trash2 className="h-3.5 w-3.5" />
            {t("clearAll")}
          </Button>
        )}
      </div>

      {sessions.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/50">
            <BarChart3 className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <p className="text-muted-foreground">{t("noSessions")}</p>
        </div>
      ) : (
        <div className="w-full max-w-2xl space-y-2">
          {sessions.map((session) => {
            const config = modeConfig[session.mode];
            const Icon = config.icon;
            return (
              <div
                key={session.id}
                className={`group flex items-center gap-4 rounded-xl border border-border/60 bg-card/50 backdrop-blur-sm px-4 py-3 transition-colors hover:bg-card/80`}
              >
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${config.bg}`}>
                  <Icon className={`h-4 w-4 ${config.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-lg font-bold tabular-nums ${config.color}`}>
                      {sessionScore(session)}
                    </span>
                    {session.suspicious && (
                      <Badge variant="destructive" className="text-[10px] h-5">
                        {tAc("suspicious")}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {session.mode.toUpperCase()} &middot; {new Date(session.createdAt).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  onClick={() => handleDelete(session.id, session.mode)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
