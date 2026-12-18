import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQS } from "../data/faqs";
import { translations, type Lang } from "../i18n/translations";

export function FaqSection({ lang }: { lang: Lang }) {
  const t = translations[lang];
  const items = FAQS[lang];
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20">
      <h2 className="mb-5 text-center font-display text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
        {t.faqTitle}
      </h2>

      <div className="space-y-2.5">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="nauta-card overflow-hidden">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="font-display text-sm font-bold text-zinc-950 sm:text-base dark:text-white">
                  {item.q}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[#CA8A04] dark:text-[#FACC15]" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-zinc-200/70 px-5 pt-3 pb-4 text-xs leading-relaxed text-zinc-600 sm:text-sm dark:border-zinc-800/80 dark:text-zinc-400">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
