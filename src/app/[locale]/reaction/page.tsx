import { useTranslations } from "next-intl";
import { ReactionArena } from "@/components/reaction/ReactionArena";

export default function ReactionPage() {
  const t = useTranslations("reaction");

  return (
    <div className="flex flex-col items-center gap-8">
      <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-500 to-green-400 bg-clip-text text-transparent">
        {t("title")}
      </h1>
      <ReactionArena />
    </div>
  );
}
