import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ShieldCheck, Smartphone, Sparkles, X, Zap } from "lucide-react";
import { BudgetSection } from "./components/BudgetSection";
import { EditorWorkspace, type SessionVersion } from "./components/EditorWorkspace";
import { FaqSection } from "./components/FaqSection";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { InfoBanner } from "./components/InfoBanner";
import { PresetGrid } from "./components/PresetGrid";
import { SmartDropzone } from "./components/SmartDropzone";
import { SupportToast, triggerSupportPrompt } from "./components/SupportPrompt";
import { getDemoBudget } from "./data/demoBudget";
import { MODIFICATION_PRESETS, type ModificationPreset } from "./data/presets";
import { translations, type Lang } from "./i18n/translations";
import { trackPageView } from "./lib/analytics";
import { requestBudget, requestModification, type BudgetEstimate } from "./lib/api";
import {
  buildModiNautaJsonLd,
  matchSeoRoute,
  SEO_ROUTES,
  SITE_URL,
  type SeoRouteDefinition,
} from "./lib/seoRoutes";
import {
  loadImageElement,
  prepareImageForUpload,
  type QualityPreset,
} from "./lib/imageUtils";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface LoadedBaseImage {
  source: File | string;
  previewUrl: string;
  isObjectUrl: boolean;
  width: number;
  height: number;
  bytes: number;
}

export default function App() {
  const initialResolved = useMemo(() => {
    const matched = matchSeoRoute(window.location.pathname);
    if (window.location.pathname !== "/" && window.location.pathname !== "") {
      return { route: matched, lang: matched.lang };
    }
    let resolvedLang: Lang = "es";
    if (window.location.search.includes("lang=en")) {
      resolvedLang = "en";
    } else {
      try {
        const saved = localStorage.getItem("modinauta-lang");
        if (saved === "en" || saved === "es") resolvedLang = saved;
      } catch {
        // Ignore storage errors
      }
    }
    const routeForLang =
      resolvedLang === matched.lang
        ? matched
        : SEO_ROUTES.find(
            (r) => r.path === (resolvedLang === "en" ? matched.altEnPath : matched.altEsPath)
          ) || matched;
    return { route: routeForLang, lang: resolvedLang };
  }, []);

  const [activeRoute, setActiveRoute] = useState<SeoRouteDefinition>(initialResolved.route);
  const [lang, setLang] = useState<Lang>(initialResolved.lang);

  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof document !== "undefined" && document.documentElement.classList.contains("light")) {
      return "light";
    }
    return "dark";
  });

  const [showBanner, setShowBanner] = useState(true);
  const [baseImage, setBaseImage] = useState<LoadedBaseImage | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<ModificationPreset | null>(null);
  const [prompt, setPrompt] = useState("");
  const [quality, setQuality] = useState<QualityPreset>("mobile");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dropError, setDropError] = useState<string | null>(null);
  const [history, setHistory] = useState<SessionVersion[]>([]);
  const [activeVersion, setActiveVersion] = useState<SessionVersion | null>(null);
  const [isExampleMode, setIsExampleMode] = useState(false);
  const [budget, setBudget] = useState<BudgetEstimate | null>(null);
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [budgetKey, setBudgetKey] = useState<string>("");

  const abortRef = useRef<AbortController | null>(null);
  const budgetAbortRef = useRef<AbortController | null>(null);
  const baseImageRef = useRef<LoadedBaseImage | null>(null);
  baseImageRef.current = baseImage;

  const t = translations[lang];

  const navigateToSeoRoute = useCallback((route: SeoRouteDefinition) => {
    setActiveRoute(route);
    setLang(route.lang);
    try {
      if (window.location.pathname !== route.path) {
        window.history.pushState({}, "", route.path);
      }
    } catch {
      // Ignore history errors
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleChangeLang = useCallback(
    (nextLang: Lang) => {
      const targetPath = nextLang === "es" ? activeRoute.altEsPath : activeRoute.altEnPath;
      const targetRoute = SEO_ROUTES.find((r) => r.path === targetPath) || matchSeoRoute(targetPath);
      setActiveRoute(targetRoute);
      setLang(nextLang);
      try {
        if (window.location.pathname !== targetRoute.path) {
          window.history.replaceState({}, "", targetRoute.path);
        }
      } catch {
        // Ignore history errors
      }
    },
    [activeRoute]
  );

  useEffect(() => {
    const onPopState = () => {
      const matched = matchSeoRoute(window.location.pathname);
      setActiveRoute(matched);
      setLang(matched.lang);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const canonicalUrl = activeRoute.path === "/" ? SITE_URL : `${SITE_URL}${activeRoute.path}`;
    const esUrl = activeRoute.altEsPath === "/" ? SITE_URL : `${SITE_URL}${activeRoute.altEsPath}`;
    const enUrl = `${SITE_URL}${activeRoute.altEnPath}`;

    document.documentElement.lang = lang;
    document.title = activeRoute.title;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute("content", content);
    };
    const setLink = (selector: string, href: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute("href", href);
    };

    setMeta('meta[name="description"]', activeRoute.description);
    setMeta('meta[name="keywords"]', activeRoute.keywords);
    setMeta('meta[property="og:title"]', activeRoute.title);
    setMeta('meta[property="og:description"]', activeRoute.description);
    setMeta('meta[property="og:url"]', canonicalUrl);
    setMeta('meta[property="og:locale"]', lang === "es" ? "es_AR" : "en_US");
    setMeta('meta[property="og:locale:alternate"]', lang === "es" ? "en_US" : "es_AR");
    setMeta('meta[name="twitter:title"]', activeRoute.title);
    setMeta('meta[name="twitter:description"]', activeRoute.description);

    setLink('link[rel="canonical"]', canonicalUrl);
    setLink('link[rel="alternate"][hreflang="es"]', esUrl);
    setLink('link[rel="alternate"][hreflang="en"]', enUrl);
    setLink('link[rel="alternate"][hreflang="x-default"]', esUrl);

    const jsonLdEl = document.getElementById("modinauta-jsonld");
    if (jsonLdEl) {
      jsonLdEl.textContent = JSON.stringify(buildModiNautaJsonLd(activeRoute));
    }

    try {
      localStorage.setItem("modinauta-lang", lang);
    } catch {
      // Ignore storage errors
    }
    trackPageView(activeRoute.path, activeRoute.title, lang);
  }, [lang, activeRoute]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.remove("dark");
      root.classList.add("light");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
    try {
      localStorage.setItem("modinauta-theme", theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      budgetAbortRef.current?.abort();
      if (baseImageRef.current?.isObjectUrl) {
        URL.revokeObjectURL(baseImageRef.current.previewUrl);
      }
    };
  }, []);

  const replaceBaseImage = useCallback((next: LoadedBaseImage | null) => {
    setBaseImage((prev) => {
      if (prev?.isObjectUrl) {
        URL.revokeObjectURL(prev.previewUrl);
      }
      return next;
    });
  }, []);

  const handleSelectFile = useCallback(
    async (file: File) => {
      setDropError(null);
      setError(null);

      if (!ALLOWED_TYPES.has(file.type) && !file.type.startsWith("image/")) {
        const msg = translations[lang].editor.errorInvalidFile;
        setDropError(msg);
        setError(msg);
        return;
      }

      try {
        const objectUrl = URL.createObjectURL(file);
        const img = await loadImageElement(objectUrl);
        replaceBaseImage({
          source: file,
          previewUrl: objectUrl,
          isObjectUrl: true,
          width: img.naturalWidth,
          height: img.naturalHeight,
          bytes: file.size,
        });
        setActiveVersion(null);
        setHistory([]);
        setIsExampleMode(false);
        setBudget(null);
        setBudgetError(null);
        setBudgetKey("");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        const msg = translations[lang].editor.errorInvalidFile;
        setDropError(msg);
        setError(msg);
      }
    },
    [lang, replaceBaseImage]
  );

  const handleTryExample = useCallback(() => {
    setDropError(null);
    setError(null);
    const pergolaPreset = MODIFICATION_PRESETS.find((p) => p.id === "pergola-madera") ?? null;
    const beforeUrl = "/example-before.jpg";
    const afterUrl = "/example-after.jpg";
    const demoVersion: SessionVersion = {
      id: "demo-terrace-1",
      beforeUrl,
      afterUrl,
      label: lang === "es" ? "Pérgola + luces + plantas" : "Pergola + lights + plants",
      width: 640,
      height: 480,
      durationMs: 0,
      model: "Demo",
      isExample: true,
    };

    replaceBaseImage({
      source: beforeUrl,
      previewUrl: beforeUrl,
      isObjectUrl: false,
      width: 640,
      height: 480,
      bytes: 0,
    });
    const demoPrompt =
      lang === "es"
        ? "Con guirnalda de luces cálidas y plantas en macetas"
        : "With warm string lights and potted plants";
    setSelectedPreset(pergolaPreset);
    setPrompt(demoPrompt);
    setActiveVersion(demoVersion);
    setHistory([demoVersion]);
    setIsExampleMode(true);
    setBudget(getDemoBudget(lang));
    setBudgetError(null);
    setBudgetKey(`${pergolaPreset?.id ?? ""}|${demoPrompt.trim()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [lang, replaceBaseImage]);

  const handlePickPreset = useCallback((preset: ModificationPreset) => {
    setSelectedPreset(preset);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!baseImage) return;
    const trimmed = prompt.trim();
    if (!selectedPreset && trimmed.length < 3) {
      setError(translations[lang].editor.errorMissingPrompt);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setIsLoading(true);

    try {
      const prepared = await prepareImageForUpload(baseImage.source, quality);
      const result = await requestModification({
        imageBlob: prepared.blob,
        width: prepared.width,
        height: prepared.height,
        prompt: trimmed,
        presetId: selectedPreset?.id,
        presetPrompt: selectedPreset?.prompt,
        signal: controller.signal,
      });

      if (!result.ok) {
        if (result.error.code === "ABORTED") return;
        setError(
          result.error.error || translations[lang].editor.errorNetwork
        );
        return;
      }

      const label =
        selectedPreset && trimmed
          ? `${selectedPreset[lang].title} · ${trimmed.slice(0, 32)}`
          : selectedPreset
            ? selectedPreset[lang].title
            : trimmed.slice(0, 40);

      const newVersion: SessionVersion = {
        id: crypto.randomUUID(),
        beforeUrl: prepared.dataUrl,
        afterUrl: result.data.image,
        label,
        width: result.data.width,
        height: result.data.height,
        durationMs: result.data.durationMs,
        model: result.data.model,
      };

      setActiveVersion(newVersion);
      setHistory((prev) => [newVersion, ...prev.filter((v) => !v.isExample)].slice(0, 8));
      setIsExampleMode(false);
      triggerSupportPrompt(2200);
    } catch {
      setError(translations[lang].editor.errorNetwork);
    } finally {
      setIsLoading(false);
    }
  }, [baseImage, lang, prompt, quality, selectedPreset]);

  const handleCalculateBudget = useCallback(async () => {
    const trimmed = prompt.trim();
    const presetTitle = selectedPreset ? selectedPreset[lang].title : "";
    if (!presetTitle && trimmed.length < 3) {
      setBudgetError(translations[lang].budget.needPrompt);
      return;
    }

    budgetAbortRef.current?.abort();
    const controller = new AbortController();
    budgetAbortRef.current = controller;

    setBudgetError(null);
    setBudgetLoading(true);
    const keySnapshot = `${selectedPreset?.id ?? ""}|${trimmed}`;

    try {
      const result = await requestBudget({
        presetTitle,
        description: trimmed,
        lang,
        signal: controller.signal,
      });

      if (!result.ok) {
        if (result.error.code === "ABORTED") return;
        setBudgetError(result.error.error || translations[lang].editor.errorNetwork);
        return;
      }

      setBudget(result.data);
      setBudgetKey(keySnapshot);
    } catch {
      setBudgetError(translations[lang].editor.errorNetwork);
    } finally {
      setBudgetLoading(false);
    }
  }, [lang, prompt, selectedPreset]);

  const handleUseResultAsBase = useCallback(() => {
    if (!activeVersion) return;
    replaceBaseImage({
      source: activeVersion.afterUrl,
      previewUrl: activeVersion.afterUrl,
      isObjectUrl: false,
      width: activeVersion.width,
      height: activeVersion.height,
      bytes: 0,
    });
    setActiveVersion(null);
    setSelectedPreset(null);
    setPrompt("");
    setError(null);
    setIsExampleMode(false);
    setBudget(null);
    setBudgetError(null);
    setBudgetKey("");
  }, [activeVersion, replaceBaseImage]);

  const handleResetHome = useCallback(() => {
    abortRef.current?.abort();
    budgetAbortRef.current?.abort();
    setIsLoading(false);
    setBudgetLoading(false);
    setError(null);
    setBudgetError(null);
    setDropError(null);
    replaceBaseImage(null);
    setActiveVersion(null);
    setHistory([]);
    setIsExampleMode(false);
    setBudget(null);
    setBudgetKey("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [replaceBaseImage]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        lang={lang}
        onChangeLang={handleChangeLang}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        onResetHome={handleResetHome}
      />

      {showBanner && <InfoBanner lang={lang} onDismiss={() => setShowBanner(false)} />}

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-16 px-4 pt-8 sm:px-6 sm:pt-12">
        {baseImage ? (
          <div className="space-y-8">
            <EditorWorkspace
              lang={lang}
              baseImageUrl={baseImage.previewUrl}
              baseNaturalWidth={baseImage.width}
              baseNaturalHeight={baseImage.height}
              baseBytes={baseImage.bytes}
              activeVersion={activeVersion}
              history={history}
              selectedPreset={selectedPreset}
              prompt={prompt}
              quality={quality}
              isLoading={isLoading}
              error={error}
              isExampleMode={isExampleMode}
              onChangePrompt={setPrompt}
              onSelectPreset={setSelectedPreset}
              onChangeQuality={setQuality}
              onGenerate={handleGenerate}
              onPickNewFile={handleSelectFile}
              onSelectVersion={setActiveVersion}
              onUseResultAsBase={handleUseResultAsBase}
              onBackHome={handleResetHome}
            />

            <BudgetSection
              lang={lang}
              budget={budget}
              isLoading={budgetLoading}
              error={budgetError}
              canCalculate={Boolean(selectedPreset || prompt.trim().length >= 3)}
              isStale={Boolean(
                budget &&
                  budgetKey &&
                  budgetKey !== `${selectedPreset?.id ?? ""}|${prompt.trim()}`
              )}
              onCalculate={handleCalculateBudget}
            />
          </div>
        ) : (
          <section className="space-y-8">
            {/* Hero */}
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-400/12 px-3 py-1 text-xs font-semibold text-[#CA8A04] dark:text-[#FACC15]">
                <Sparkles className="h-3.5 w-3.5" />
                {t.eyebrow}
              </span>

              <h1 className="font-display text-3xl leading-[1.1] font-extrabold tracking-tight text-zinc-950 sm:text-5xl dark:text-white">
                {activeRoute.h1Before}
                <span className="text-[#CA8A04] dark:text-[#FACC15]">{activeRoute.h1Highlight}</span>
                {activeRoute.h1After}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                {activeRoute.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                  <Zap className="h-3.5 w-3.5 text-[#CA8A04] dark:text-[#FACC15]" />
                  {t.badgeFree}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  {t.badgePrivacy}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                  <Smartphone className="h-3.5 w-3.5 text-[#CA8A04] dark:text-[#FACC15]" />
                  {t.badgeLight}
                </span>
              </div>
            </div>

            {/* Pending preselected preset reminder */}
            {selectedPreset && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FACC15]/50 bg-amber-400/12 px-4 py-2.5 text-xs sm:text-sm">
                <span className="text-zinc-800 dark:text-zinc-100">
                  <strong className="font-bold text-[#CA8A04] dark:text-[#FACC15]">
                    {t.editor.pendingPresetBanner}
                  </strong>{" "}
                  {selectedPreset[lang].title} —{" "}
                  <span className="text-zinc-600 dark:text-zinc-300">
                    {t.editor.pendingPresetHint}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPreset(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-zinc-600 hover:bg-black/5 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                  {t.editor.clearPreset}
                </button>
              </div>
            )}

            {/* Smart Dropzone */}
            <SmartDropzone
              lang={lang}
              onSelectFile={handleSelectFile}
              onTryExample={handleTryExample}
              error={dropError}
            />
          </section>
        )}

        {/* Preset catalog (also clickable from inside the editor to switch ideas quickly) */}
        <PresetGrid
          lang={lang}
          selectedPresetId={selectedPreset?.id}
          onSelectPreset={handlePickPreset}
        />

        {/* How it works (shown when no photo is loaded to keep editor focused) */}
        {!baseImage && (
          <section className="space-y-5">
            <h2 className="text-center font-display text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
              {t.howTitle}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {t.steps.map((step) => (
                <div key={step.num} className="nauta-card p-5">
                  <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FACC15] font-display text-sm font-extrabold text-zinc-950">
                    {step.num}
                  </span>
                  <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FAQ */}
        <FaqSection lang={lang} />

        {/* Crawlable SEO Direct Links */}
        <section className="space-y-4">
          <h2 className="text-center font-display text-base font-extrabold tracking-tight text-zinc-950 sm:text-lg dark:text-white">
            {lang === "es"
              ? "Accesos directos por ambiente (IA gratuita)"
              : "Direct shortcuts by space (free AI)"}
          </h2>
          <nav
            aria-label={lang === "es" ? "Accesos directos" : "Direct shortcuts"}
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {SEO_ROUTES.filter((r) => r.lang === lang).map((route) => {
              const isCurrent = route.path === activeRoute.path;
              return (
                <a
                  key={route.path}
                  href={route.path}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      navigateToSeoRoute(route);
                    }
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    isCurrent
                      ? "border-[#FACC15] bg-[#FACC15] font-bold text-zinc-950 shadow-xs"
                      : "border-zinc-200 bg-white text-zinc-700 hover:border-[#FACC15]/60 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                  }`}
                >
                  {route.shortLabel}
                </a>
              );
            })}
          </nav>
        </section>
      </main>

      <Footer lang={lang} />
      <SupportToast
        lang={lang}
        appName="ModiNauta"
        titleEs="¡Tu diseño con IA está listo!"
        titleEn="Your AI makeover is ready!"
        bodyEs="Ayudanos a mantener la IA gratuita, rápida y sin guardar tus fotos."
        bodyEn="Help us keep this AI fast, free, and without storing your photos."
      />
    </div>
  );
}
