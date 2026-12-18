import { useRef, useState } from "react";
import { Camera, Sparkles, UploadCloud } from "lucide-react";
import { translations, type Lang } from "../i18n/translations";

interface SmartDropzoneProps {
  lang: Lang;
  onSelectFile: (file: File) => void;
  onTryExample: () => void;
  error?: string | null;
}

export function SmartDropzone({
  lang,
  onSelectFile,
  onTryExample,
  error,
}: SmartDropzoneProps) {
  const t = translations[lang];
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onSelectFile(file);
  };

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`nauta-dropzone flex cursor-pointer flex-col items-center justify-center px-6 py-10 text-center sm:py-12 ${
          dragging ? "nauta-dropzone-active scale-[1.005]" : ""
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <div className="mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FACC15] text-zinc-950 shadow-md shadow-amber-400/20">
          <UploadCloud className="h-7 w-7" strokeWidth={2.2} />
        </div>

        <span className="mb-2 inline-flex rounded-full bg-zinc-200/80 px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-zinc-600 uppercase dark:bg-zinc-800 dark:text-zinc-300">
          {t.smartDrop}
        </span>

        <h2 className="font-display text-lg font-bold text-zinc-950 sm:text-xl dark:text-white">
          {t.dropTitle}
        </h2>
        <p className="mt-1.5 max-w-md text-xs text-zinc-500 sm:text-sm dark:text-zinc-400">
          {t.dropSubtitle}
        </p>

        <div
          className="mt-6 flex flex-wrap items-center justify-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-bold text-zinc-950 shadow-sm transition hover:bg-[#EAB308]"
          >
            <Camera className="h-4 w-4" />
            {t.btnChoosePhoto}
          </button>

          <button
            type="button"
            onClick={onTryExample}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition hover:border-[#FACC15] hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-[#FACC15] dark:hover:text-white"
          >
            <Sparkles className="h-4 w-4 text-[#CA8A04] dark:text-[#FACC15]" />
            {t.btnTryExample}
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-3 text-center text-sm font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
