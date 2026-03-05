import { useTranslations } from "next-intl";
import { CpsArena } from "@/components/cps/CpsArena";

export default function CpsPage() {
  const t = useTranslations("cps");

  return (
    <div className="flex flex-col items-center gap-8">
      <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
        {t("title")}
      </h1>
      <CpsArena />
    </div>
  );
}
