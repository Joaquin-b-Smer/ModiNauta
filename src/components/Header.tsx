import { Home, Moon, Sparkles, Sun } from "lucide-react";
import { translations, type Lang } from "../i18n/translations";
import { SupportPill } from "./SupportPrompt";

interface HeaderProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onResetHome: () => void;
}

export function Header({
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  onResetHome,
}: HeaderProps) {
  const t = translations[lang];
  const joappsUrl = lang === "en" ? "https://joapps.com.ar/en" : "https://joapps.com.ar";

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAFAFA]/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#0A0A0A]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-1.5 px-3 sm:h-[74px] sm:gap-2 sm:px-6">
        {/* Left: JoApps official logo (dark pill in light mode like PDFNauta, clean in dark mode) */}
        <a
          href={joappsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center rounded-xl bg-zinc-950 px-2.5 py-1.5 shadow-sm transition hover:scale-[1.02] hover:opacity-95 sm:rounded-2xl sm:px-4 sm:py-2 dark:bg-transparent dark:px-0 dark:py-0 dark:shadow-none"
          aria-label="JoApps — Página principal"
        >
          <img
            src="/joapps-logo.png"
            alt="JoApps"
            className="h-5 w-auto object-contain sm:h-9"
          />
        </a>

        {/* Center: ModiNauta identity */}
        <button
          type="button"
          onClick={onResetHome}
          className="group flex min-w-0 cursor-pointer items-center gap-1.5 text-left sm:gap-2.5"
        >
          <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FACC15] text-zinc-950 shadow-sm transition group-hover:scale-[1.03] sm:h-9 sm:w-9 sm:rounded-xl">
            <Home className="h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]" strokeWidth={2.4} />
            <Sparkles
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-zinc-950 p-0.5 text-[#FACC15] sm:h-3 sm:w-3"
              strokeWidth={2.5}
            />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="flex items-center gap-1.5 leading-none">
              <span className="font-display text-[15px] font-extrabold tracking-tight text-zinc-950 sm:text-lg dark:text-white">
                Modi<span className="text-[#CA8A04] dark:text-[#FACC15]">Nauta</span>
              </span>
              <span className="nauta-emerald-badge hidden rounded-full px-1.5 py-0.5 text-[10px] font-bold tracking-wide sm:inline-flex">
                V1.0
              </span>
              <span className="hidden text-xs text-zinc-500 md:inline dark:text-zinc-400">
                by <strong className="font-semibold text-zinc-800 dark:text-zinc-200">JoApps</strong>
              </span>
            </span>
            <span className="hidden truncate text-[11px] text-zinc-500 sm:block dark:text-zinc-400">
              {t.subtitle}
            </span>
          </span>
        </button>

        {/* Right: Support pill + ES|EN toggle + Theme toggle */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <SupportPill lang={lang} appName="ModiNauta" className="hidden md:inline-flex" />
          <div
            className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-100 p-0.5 text-[11px] font-semibold sm:text-xs dark:border-zinc-800 dark:bg-zinc-900"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => onChangeLang("es")}
              className={`cursor-pointer rounded-full px-2 py-0.5 transition sm:px-2.5 sm:py-1 ${
                lang === "es"
                  ? "bg-[#FACC15] text-zinc-950 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => onChangeLang("en")}
              className={`cursor-pointer rounded-full px-2 py-0.5 transition sm:px-2.5 sm:py-1 ${
                lang === "en"
                  ? "bg-[#FACC15] text-zinc-950 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-zinc-700 transition hover:border-[#FACC15]/60 hover:text-zinc-950 sm:h-8 sm:w-8 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-[#FACC15]"
            aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
          </button>
        </div>
      </div>

      {/* Slim mobile bar with Donate */}
      <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 px-3 py-1.5 md:hidden dark:border-zinc-800/70">
        <span className="truncate text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          {lang === "en" ? "Free AI · No photos stored" : "IA gratis · Sin guardar fotos"}
        </span>
        <SupportPill lang={lang} appName="ModiNauta" placement="mobile_header_pill" />
      </div>
    </header>
  );
}
