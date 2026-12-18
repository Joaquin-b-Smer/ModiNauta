import { useMemo, useState } from "react";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import {
  MODIFICATION_PRESETS,
  ROOM_CATEGORIES,
  type ModificationPreset,
  type RoomCategory,
} from "../data/presets";
import { translations, type Lang } from "../i18n/translations";
import { PresetIcon } from "./PresetIcon";

interface PresetGridProps {
  lang: Lang;
  selectedPresetId?: string | null;
  onSelectPreset: (preset: ModificationPreset) => void;
}

export function PresetGrid({
  lang,
  selectedPresetId,
  onSelectPreset,
}: PresetGridProps) {
  const t = translations[lang];
  const [category, setCategory] = useState<RoomCategory>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MODIFICATION_PRESETS.filter((preset) => {
      if (category !== "all" && preset.category !== category) return false;
      if (!q) return true;
      const copy = preset[lang];
      const catLabel = t.categories[preset.category].toLowerCase();
      return (
        copy.title.toLowerCase().includes(q) ||
        copy.desc.toLowerCase().includes(q) ||
        catLabel.includes(q)
      );
    });
  }, [category, query, lang, t.categories]);

  return (
    <section id="ideas" className="scroll-mt-20">
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
            {t.presetsHeading}
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t.presetsSubheading}</p>
        </div>
      </div>

      {/* Category tabs + Search */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 md:flex-wrap md:pb-0">
          {ROOM_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-[#FACC15] text-zinc-950 shadow-xs"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:border-[#FACC15]/60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                {t.categories[cat]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72 lg:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-xl border border-zinc-200 bg-white py-2 pr-3 pl-9 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-[#FACC15] dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="nauta-card p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
          {t.presetsEmpty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((preset) => {
            const copy = preset[lang];
            const isSelected = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className={`nauta-card nauta-card-interactive group flex cursor-pointer flex-col p-5 text-left ${
                  isSelected
                    ? "!border-[#FACC15] ring-2 ring-[#FACC15]/25"
                    : ""
                }`}
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-[#CA8A04] dark:bg-amber-400/10 dark:text-[#FACC15]">
                    <PresetIcon name={preset.icon} className="h-5 w-5" />
                  </span>
                  <span className="nauta-emerald-badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                    <Sparkles className="h-3 w-3" />
                    {t.categories[preset.category]}
                  </span>
                </div>

                <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                  {copy.title}
                </h3>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
                  {copy.desc}
                </p>

                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#CA8A04] transition group-hover:translate-x-0.5 dark:text-[#FACC15]">
                  {t.presetUse}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
