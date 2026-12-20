import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { translations, type Lang } from "../i18n/translations";
import { SupportPill } from "./SupportPrompt";

export function Footer({ lang }: { lang: Lang }) {
  const t = translations[lang];
  const langSuffix = lang === "en" ? "/en" : "";

  return (
    <footer className="mt-20 border-t border-zinc-200/80 bg-zinc-50/70 dark:border-zinc-800/80 dark:bg-zinc-950/60">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="nauta-emerald-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t.badgePrivacy}
          </span>
          <p className="max-w-2xl text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
            {t.footerPrivacy}
          </p>
          <SupportPill
            lang={lang}
            appName="ModiNauta"
            placement="footer_pill"
            menuDirection="up"
            menuAlign="center"
            className="mt-2"
          />
        </div>

        <div>
          <p className="mb-4 text-center font-display text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {t.footerMore}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {t.apps.map((app) => {
              const prefix = app.name.replace(/Nauta$/, "");
              const baseUrl = app.url.replace(/\/+$/, "");
              const href =
                lang === "en" && !baseUrl.includes("verinauta")
                  ? `${baseUrl}/en`
                  : app.url;
              return (
                <a
                  key={app.name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nauta-card nauta-card-interactive group flex flex-col justify-between p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-extrabold text-zinc-950 dark:text-white">
                        {prefix}
                        <span className="text-[#CA8A04] dark:text-[#FACC15]">Nauta</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#CA8A04] dark:group-hover:text-[#FACC15]" />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {app.desc}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-200/70 pt-6 text-xs text-zinc-500 sm:flex-row dark:border-zinc-800/80 dark:text-zinc-400">
          <span>{t.footerCopyright}</span>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <a
              href={lang === "en" ? "https://joapps.com.ar/en/privacy" : "https://joapps.com.ar/privacidad"}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-zinc-900 dark:hover:text-[#FACC15]"
            >
              {lang === "en" ? "Privacy" : "Privacidad"}
            </a>
            <a
              href={lang === "en" ? "https://joapps.com.ar/en/terms" : "https://joapps.com.ar/terminos"}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-zinc-900 dark:hover:text-[#FACC15]"
            >
              {lang === "en" ? "Terms" : "Términos"}
            </a>
            <a
              href={`https://joapps.com.ar${langSuffix}#contacto`}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-zinc-900 dark:hover:text-[#FACC15]"
            >
              {lang === "en" ? "Contact" : "Contacto"}
            </a>
            <a
              href={`https://joapps.com.ar${langSuffix}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition hover:text-zinc-900 dark:hover:text-[#FACC15]"
            >
              joapps.com.ar
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
