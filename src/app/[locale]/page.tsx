import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Mouse, Zap, Target, ArrowRight } from "lucide-react";

export default function HomePage() {
  const t = useTranslations("home");

  const modes = [
    {
      href: "/cps",
      title: "CPS Test",
      desc: t("cpsDesc"),
      icon: Mouse,
      gradient: "from-blue-500 to-cyan-400",
      glow: "group-hover:shadow-blue-500/25",
      iconBg: "bg-blue-500/10 group-hover:bg-blue-500/20",
      iconColor: "text-blue-500",
      borderHover: "hover:border-blue-500/30",
    },
    {
      href: "/reaction",
      title: "Reaction Time",
      desc: t("reactionDesc"),
      icon: Zap,
      gradient: "from-emerald-500 to-green-400",
      glow: "group-hover:shadow-emerald-500/25",
      iconBg: "bg-emerald-500/10 group-hover:bg-emerald-500/20",
      iconColor: "text-emerald-500",
      borderHover: "hover:border-emerald-500/30",
    },
    {
      href: "/aim",
      title: "Aim Trainer",
      desc: t("aimDesc"),
      icon: Target,
      gradient: "from-rose-500 to-orange-400",
      glow: "group-hover:shadow-rose-500/25",
      iconBg: "bg-rose-500/10 group-hover:bg-rose-500/20",
      iconColor: "text-rose-500",
      borderHover: "hover:border-rose-500/30",
    },
  ] as const;

  return (
    <div className="flex flex-col items-center gap-12 pt-8">
      {/* Hero */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
          <Crosshair className="h-3.5 w-3.5" />
          Mouse Performance Lab
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
          <span className="bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-transparent">
            {t("title")}
          </span>
        </h1>
        <p className="mx-auto max-w-md text-lg text-muted-foreground">
          {t("subtitle")}
        </p>
      </div>

      {/* Mode cards */}
      <div className="grid w-full max-w-3xl gap-5 sm:grid-cols-3">
        {modes.map((mode) => (
          <Link key={mode.href} href={mode.href} className="group">
            <div
              className={`relative h-full overflow-hidden rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl ${mode.glow} ${mode.borderHover}`}
            >
              {/* Gradient accent line */}
              <div className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r ${mode.gradient} opacity-0 transition-opacity group-hover:opacity-100`} />

              <div
                className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${mode.iconBg}`}
              >
                <mode.icon className={`h-6 w-6 ${mode.iconColor}`} />
              </div>

              <h3 className="text-lg font-semibold mb-2">{mode.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{mode.desc}</p>

              <div className={`mt-4 inline-flex items-center gap-1 text-sm font-medium ${mode.iconColor} opacity-0 translate-x-0 transition-all group-hover:opacity-100`}>
                Play
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Crosshair({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="22" y1="12" x2="18" y2="12" />
      <line x1="6" y1="12" x2="2" y2="12" />
      <line x1="12" y1="6" x2="12" y2="2" />
      <line x1="12" y1="22" x2="12" y2="18" />
    </svg>
  );
}
