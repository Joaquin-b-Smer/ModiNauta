import { useState } from "react";
import {
  AlertCircle,
  Calculator,
  Check,
  Copy,
  Globe,
  Loader2,
  MapPin,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { translations, type Lang } from "../i18n/translations";
import type { BudgetEstimate } from "../lib/api";

interface BudgetSectionProps {
  lang: Lang;
  budget: BudgetEstimate | null;
  isLoading: boolean;
  error: string | null;
  canCalculate: boolean;
  isStale: boolean;
  onCalculate: () => void;
}

const arsFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function formatRange(min: number, max: number, currency: "ARS" | "USD"): string {
  const fmt = currency === "ARS" ? arsFormatter : usdFormatter;
  if (min === max) return fmt.format(min);
  return `${fmt.format(min)} – ${fmt.format(max)}`;
}

export function BudgetSection({
  lang,
  budget,
  isLoading,
  error,
  canCalculate,
  isStale,
  onCalculate,
}: BudgetSectionProps) {
  const tb = translations[lang].budget;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!budget) return;
    const lines = [
      `ModiNauta by JoApps — ${tb.title}`,
      budget.summary,
      `• ${tb.marketArTitle} (${tb.marketArSource}): ${formatRange(budget.arsMin, budget.arsMax, "ARS")}`,
      `• ${tb.marketIntlTitle} (${tb.marketIntlSource}): ${formatRange(budget.usdMin, budget.usdMax, "USD")}`,
    ];
    if (budget.note) lines.push(budget.note);

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <section id="presupuesto" className="nauta-card overflow-hidden p-5 sm:p-6">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400/15 text-[#CA8A04] dark:bg-amber-400/10 dark:text-[#FACC15]">
              <Calculator className="h-4 w-4" />
            </span>
            <h2 className="font-display text-lg font-extrabold tracking-tight text-zinc-950 sm:text-xl dark:text-white">
              {tb.title}
            </h2>
            <span className="nauta-emerald-badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
              <Sparkles className="h-3 w-3" />
              {budget?.isExample ? tb.exampleTag : tb.badge}
            </span>
          </div>
          <p className="text-xs text-zinc-600 sm:text-sm dark:text-zinc-400">{tb.subtitle}</p>
        </div>

        <button
          type="button"
          disabled={isLoading || !canCalculate}
          onClick={onCalculate}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2.5 font-display text-xs font-extrabold text-zinc-950 shadow-xs transition hover:bg-[#EAB308] disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {tb.ctaGenerating}
            </>
          ) : budget ? (
            <>
              <RefreshCw className="h-4 w-4" />
              {tb.ctaRecalculate}
            </>
          ) : (
            <>
              <Calculator className="h-4 w-4" />
              {tb.ctaGenerate}
            </>
          )}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!budget && !isLoading && (
        <div className="mt-4 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 px-4 py-5 text-center text-xs text-zinc-600 sm:text-sm dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
          {canCalculate ? tb.emptyHint : tb.needPrompt}
        </div>
      )}

      {isLoading && !budget && (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="h-28 animate-pulse rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/70" />
          <div className="h-28 animate-pulse rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/70" />
        </div>
      )}

      {budget && (
        <div className={`mt-5 space-y-4 ${isLoading ? "opacity-60 transition" : ""}`}>
          {isStale && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3.5 py-2 text-xs font-medium text-amber-900 dark:text-amber-200">
              <RefreshCw className="h-3.5 w-3.5 shrink-0 text-[#CA8A04] dark:text-[#FACC15]" />
              <span>{tb.staleNotice}</span>
            </div>
          )}

          {/* Dual Market Summary Cards (no itemized table or external links) */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-[#FACC15]/45 bg-amber-400/[0.08] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-zinc-800 uppercase dark:text-zinc-100">
                    <MapPin className="h-3.5 w-3.5 text-sky-500" />
                    AR • {tb.marketArTitle}
                  </span>
                  <p className="mt-0.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    {tb.marketArSource}
                  </p>
                </div>
                <span className="rounded-full bg-[#FFE600] px-2.5 py-0.5 text-[10px] font-extrabold text-zinc-950">
                  ARS
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-0.5">
                <span className="font-display text-2xl font-extrabold tracking-tight text-zinc-950 tabular-nums sm:text-[28px] dark:text-white">
                  {formatRange(budget.arsMin, budget.arsMax, "ARS")}
                </span>
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {tb.estimatedTotal}
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-zinc-800 uppercase dark:text-zinc-100">
                    <Globe className="h-3.5 w-3.5 text-emerald-500" />
                    INTL • {tb.marketIntlTitle}
                  </span>
                  <p className="mt-0.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    {tb.marketIntlSource}
                  </p>
                </div>
                <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-400 dark:bg-zinc-800">
                  USD
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-0.5">
                <span className="font-display text-2xl font-extrabold tracking-tight text-zinc-950 tabular-nums sm:text-[28px] dark:text-white">
                  {formatRange(budget.usdMin, budget.usdMax, "USD")}
                </span>
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {tb.estimatedTotal}
                </span>
              </div>
            </div>
          </div>

          {/* Concise summary & note */}
          {(budget.summary || budget.note) && (
            <div className="flex flex-col gap-1 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-3 text-xs text-zinc-700 sm:text-sm dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-300">
              {budget.summary && (
                <p className="font-medium text-zinc-900 dark:text-zinc-100">{budget.summary}</p>
              )}
              {budget.note && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{budget.note}</p>
              )}
            </div>
          )}

          {/* Footer disclaimer + Copy button */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              <strong className="font-semibold text-zinc-700 dark:text-zinc-300">
                {tb.disclaimerPrefix}
              </strong>{" "}
              (ref. ~${budget.exchangeRef.toLocaleString("es-AR")} ARS/USD). {tb.disclaimerBody}
            </p>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-[#FACC15] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  {tb.copiedBtn}
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  {tb.copyBtn}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
