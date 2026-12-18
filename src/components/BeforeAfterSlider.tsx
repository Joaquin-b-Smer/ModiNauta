import { useCallback, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel: string;
  afterLabel: string;
  alt?: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel,
  afterLabel,
  alt = "Comparación antes y después",
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(98, Math.max(2, pct)));
  }, []);

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={alt}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setPosition((p) => Math.max(2, p - 4));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setPosition((p) => Math.min(98, p + 4));
        }
      }}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className="relative w-full touch-none overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 select-none dark:border-zinc-800"
    >
      {/* Base: After image */}
      <img
        src={afterSrc}
        alt={alt}
        draggable={false}
        className="block max-h-[540px] w-full object-contain"
      />

      {/* Clipped overlay: Before image */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          draggable={false}
          className="block h-full w-full object-contain"
        />
      </div>

      {/* Labels */}
      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-zinc-950/75 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white backdrop-blur-xs">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-[#FACC15] px-2.5 py-1 text-[11px] font-bold tracking-wide text-zinc-950 shadow-xs">
        {afterLabel}
      </span>

      {/* Divider line & handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#FACC15] shadow-[0_0_12px_rgba(250,204,21,0.85)]"
        style={{ left: `${position}%`, transform: "translateX(-50%)" }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-zinc-950 bg-[#FACC15] text-zinc-950 shadow-lg">
          <MoveHorizontal className="h-4 w-4" strokeWidth={2.5} />
        </div>
      </div>
    </div>
  );
}
