import { useMemo, useRef } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  Download,
  ImagePlus,
  Layers,
  Loader2,
  Share2,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { MODIFICATION_PRESETS, type ModificationPreset } from "../data/presets";
import { translations, type Lang } from "../i18n/translations";
import {
  computeTargetDimensions,
  downloadDataUrl,
  formatBytes,
  shareImageDataUrl,
  type QualityPreset,
} from "../lib/imageUtils";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { PresetIcon } from "./PresetIcon";
import { SupportInlineHint, triggerSupportPrompt } from "./SupportPrompt";

export interface SessionVersion {
  id: string;
  beforeUrl: string;
  afterUrl: string;
  label: string;
  width: number;
  height: number;
  durationMs: number;
  model: string;
  isExample?: boolean;
}

interface EditorWorkspaceProps {
  lang: Lang;
  baseImageUrl: string;
  baseNaturalWidth: number;
  baseNaturalHeight: number;
  baseBytes: number;
  activeVersion: SessionVersion | null;
  history: SessionVersion[];
  selectedPreset: ModificationPreset | null;
  prompt: string;
  quality: QualityPreset;
  isLoading: boolean;
  error: string | null;
  isExampleMode: boolean;
  onChangePrompt: (value: string) => void;
  onSelectPreset: (preset: ModificationPreset | null) => void;
  onChangeQuality: (quality: QualityPreset) => void;
  onGenerate: () => void;
  onPickNewFile: (file: File) => void;
  onSelectVersion: (version: SessionVersion) => void;
  onUseResultAsBase: () => void;
  onBackHome: () => void;
}

const QUALITY_OPTIONS: QualityPreset[] = ["compact", "mobile", "detail"];
const QUICK_PRESET_IDS = [
  "pergola-madera",
  "guirnalda-luces",
  "pintar-blanco-calido",
  "plantas-interior",
  "piso-madera-vinilico",
  "escritorio-home-office",
  "iluminacion-calida",
  "cortinas-roller",
];

export function EditorWorkspace({
  lang,
  baseImageUrl,
  baseNaturalWidth,
  baseNaturalHeight,
  baseBytes,
  activeVersion,
  history,
  selectedPreset,
  prompt,
  quality,
  isLoading,
  error,
  isExampleMode,
  onChangePrompt,
  onSelectPreset,
  onChangeQuality,
  onGenerate,
  onPickNewFile,
  onSelectVersion,
  onUseResultAsBase,
  onBackHome,
}: EditorWorkspaceProps) {
  const t = translations[lang];
  const te = t.editor;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const targetDims = useMemo(
    () => computeTargetDimensions(baseNaturalWidth, baseNaturalHeight, quality),
    [baseNaturalWidth, baseNaturalHeight, quality]
  );

  const quickPresets = useMemo(
    () =>
      QUICK_PRESET_IDS.map((id) => MODIFICATION_PRESETS.find((p) => p.id === id)).filter(
        (p): p is ModificationPreset => Boolean(p)
      ),
    []
  );

  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleDownload = () => {
    if (!activeVersion) return;
    downloadDataUrl(activeVersion.afterUrl, `modinauta-${activeVersion.id.slice(0, 8)}.jpg`);
    triggerSupportPrompt(1500);
  };

  const handleShare = async () => {
    if (!activeVersion) return;
    const shared = await shareImageDataUrl(activeVersion.afterUrl, "ModiNauta by JoApps");
    if (!shared) handleDownload();
  };

  return (
    <section className="space-y-5">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:border-[#FACC15] hover:text-zinc-950 sm:text-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {te.backToHome}
        </button>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 sm:inline-flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            {baseNaturalWidth}×{baseNaturalHeight}
            {baseBytes > 0 ? ` • ${formatBytes(baseBytes)}` : ""}
          </span>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onPickNewFile(file);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-[#FACC15] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <ImagePlus className="h-4 w-4 text-[#CA8A04] dark:text-[#FACC15]" />
            {te.changePhoto}
          </button>
        </div>
      </div>

      {isExampleMode && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-xs font-medium text-amber-900 sm:text-sm dark:text-amber-200">
          <Sparkles className="h-4 w-4 shrink-0 text-[#CA8A04] dark:text-[#FACC15]" />
          <span>{te.exampleNotice}</span>
        </div>
      )}

      {/* Main 2-column workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Preview / Slider */}
        <div className="space-y-4 lg:col-span-7">
          <div className="relative">
            {activeVersion ? (
              <BeforeAfterSlider
                beforeSrc={activeVersion.beforeUrl}
                afterSrc={activeVersion.afterUrl}
                beforeLabel={te.before}
                afterLabel={te.after}
                alt={activeVersion.label}
              />
            ) : (
              <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
                <img
                  src={baseImageUrl}
                  alt={te.originalBadge}
                  className="block max-h-[540px] w-full object-contain"
                />
                <span className="absolute top-3 left-3 rounded-full bg-zinc-950/75 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white backdrop-blur-xs">
                  {te.originalBadge}
                </span>
              </div>
            )}

            {/* Loading overlay */}
            {isLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-zinc-950/78 px-6 text-center backdrop-blur-sm">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FACC15] text-zinc-950 shadow-lg shadow-amber-400/25">
                  <Loader2 className="h-7 w-7 animate-spin" />
                </div>
                <p className="font-display text-lg font-bold text-white">{te.loadingTitle}</p>
                <p className="mt-1 max-w-sm text-xs text-zinc-300 sm:text-sm">{te.loadingSubtitle}</p>
                <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-zinc-800">
                  <div className="animate-pulse-bar h-full w-full origin-center rounded-full bg-[#FACC15]" />
                </div>
                <SupportInlineHint
                  lang={lang}
                  appName="ModiNauta"
                  forceDark
                  className="mt-4 max-w-xs"
                  messageEs="Mantener la IA gratis y sin guardar tus fotos es posible si"
                  messageEn="Keeping this AI free without storing your photos works when you"
                />
              </div>
            )}
          </div>

          {/* Action bar after result */}
          {activeVersion && !isLoading && (
            <div className="nauta-card flex flex-wrap items-center justify-between gap-3 p-3.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 font-medium dark:bg-zinc-800 dark:text-zinc-200">
                  {activeVersion.width}×{activeVersion.height} px
                </span>
                {activeVersion.durationMs > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 font-medium dark:bg-zinc-800 dark:text-zinc-200">
                    <Clock className="h-3 w-3 text-[#CA8A04] dark:text-[#FACC15]" />
                    {te.generatedIn} {(activeVersion.durationMs / 1000).toFixed(1)}s
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onUseResultAsBase}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition hover:border-[#FACC15] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                >
                  <Layers className="h-3.5 w-3.5" />
                  {te.useAsBaseBtn}
                </button>
                {canShare && (
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition hover:border-[#FACC15] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {te.shareBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#FACC15] px-3.5 py-2 text-xs font-bold text-zinc-950 transition hover:bg-[#EAB308]"
                >
                  <Download className="h-3.5 w-3.5" />
                  {te.downloadBtn}
                </button>
              </div>
            </div>
          )}

          {/* Session history strip */}
          {history.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                {te.historyTitle}
              </p>
              <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1">
                {history.map((ver) => {
                  const isActive = activeVersion?.id === ver.id;
                  return (
                    <button
                      key={ver.id}
                      type="button"
                      onClick={() => onSelectVersion(ver)}
                      className={`group relative h-16 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                        isActive
                          ? "border-[#FACC15] ring-2 ring-[#FACC15]/30"
                          : "border-zinc-200 opacity-75 hover:opacity-100 dark:border-zinc-800"
                      }`}
                      title={ver.label}
                    >
                      <img
                        src={ver.afterUrl}
                        alt={ver.label}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Controls panel */}
        <div className="nauta-card space-y-5 p-5 lg:col-span-5">
          {/* Selected preset badge */}
          {selectedPreset && (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-[#FACC15]/50 bg-amber-400/10 p-3">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FACC15] text-zinc-950">
                  <PresetIcon name={selectedPreset.icon} className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-[#CA8A04] uppercase dark:text-[#FACC15]">
                    {te.selectedPreset}
                  </p>
                  <p className="text-sm font-bold text-zinc-950 dark:text-white">
                    {selectedPreset[lang].title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectPreset(null)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-zinc-600 transition hover:bg-black/5 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                {te.clearPreset}
              </button>
            </div>
          )}

          {/* Prompt textarea */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-1">
              <label
                htmlFor="modinauta-prompt"
                className="font-display text-sm font-bold text-zinc-950 dark:text-white"
              >
                {te.promptLabel}
              </label>
              {selectedPreset && (
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {te.promptOptional}
                </span>
              )}
            </div>
            <textarea
              id="modinauta-prompt"
              rows={4}
              maxLength={600}
              value={prompt}
              disabled={isLoading}
              onChange={(e) => onChangePrompt(e.target.value)}
              placeholder={te.promptPlaceholder}
              className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-[#FACC15] focus:bg-white disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-white dark:focus:bg-zinc-900"
            />
            <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
              <span>{te.promptHint}</span>
              <span className="shrink-0 pl-2 tabular-nums">{prompt.length}/600</span>
            </div>
          </div>

          {/* Quick idea chips */}
          <div>
            <p className="mb-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              {te.quickIdeas}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {quickPresets.map((preset) => {
                const active = selectedPreset?.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={isLoading}
                    onClick={() => onSelectPreset(active ? null : preset)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition disabled:opacity-60 ${
                      active
                        ? "bg-[#FACC15] font-semibold text-zinc-950"
                        : "border border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-[#FACC15]/70 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                    }`}
                  >
                    {active ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <PresetIcon name={preset.icon} className="h-3 w-3 opacity-80" />
                    )}
                    {preset[lang].title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lightweight quality selector */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                {te.qualityLabel}
              </span>
              <span className="font-medium text-zinc-500 tabular-nums dark:text-zinc-400">
                {te.estimateLabel}: {targetDims.width}×{targetDims.height}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {QUALITY_OPTIONS.map((opt) => {
                const active = quality === opt;
                const copy = te.qualities[opt];
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isLoading}
                    onClick={() => onChangeQuality(opt)}
                    className={`cursor-pointer rounded-xl border px-2.5 py-2 text-left transition disabled:opacity-60 ${
                      active
                        ? "border-[#FACC15] bg-amber-400/12 text-zinc-950 dark:text-white"
                        : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700"
                    }`}
                  >
                    <p className="text-xs font-bold">{copy.label}</p>
                    <p className="mt-0.5 text-[10px] leading-tight text-zinc-500 dark:text-zinc-400">
                      {copy.detail}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error banner */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs leading-relaxed text-red-700 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Primary generate CTA */}
          <button
            type="button"
            disabled={isLoading}
            onClick={onGenerate}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-5 py-3.5 font-display text-sm font-extrabold text-zinc-950 shadow-md shadow-amber-400/20 transition hover:bg-[#EAB308] disabled:cursor-not-allowed disabled:opacity-65 sm:text-base"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                {te.applyingBtn}
              </>
            ) : (
              <>
                <Wand2 className="h-5 w-5" />
                {te.applyBtn}
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
