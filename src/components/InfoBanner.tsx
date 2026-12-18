import { Info, X } from "lucide-react";
import { translations, type Lang } from "../i18n/translations";

interface InfoBannerProps {
  lang: Lang;
  onDismiss: () => void;
}

export function InfoBanner({ lang, onDismiss }: InfoBannerProps) {
  const t = translations[lang];

  return (
    <div className="border-b border-amber-500/20 bg-amber-400/10 dark:border-amber-400/15 dark:bg-amber-400/[0.06]">
      <div className="mx-auto flex max-w-6xl items-start gap-2.5 px-4 py-2 text-xs leading-relaxed text-zinc-700 sm:items-center sm:px-6 dark:text-zinc-300">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#CA8A04] sm:mt-0 dark:text-[#FACC15]" />
        <p className="flex-1">
          <strong className="font-semibold text-zinc-900 dark:text-white">{t.bannerPrefix}</strong>{" "}
          {t.bannerBody}
          <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
            {t.bannerHighlight}
          </strong>
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className="cursor-pointer rounded-md p-1 text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
          aria-label="Cerrar aviso"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
