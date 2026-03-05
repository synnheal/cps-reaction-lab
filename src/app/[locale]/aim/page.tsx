import { useTranslations } from "next-intl";
import { AimArena } from "@/components/aim/AimArena";

export default function AimPage() {
  const t = useTranslations("aim");

  return (
    <div className="flex flex-col items-center gap-8">
      <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-500 to-orange-400 bg-clip-text text-transparent">
        {t("title")}
      </h1>
      <AimArena />
    </div>
  );
}
