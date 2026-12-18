import {
  Bed,
  Blinds,
  Droplets,
  Flame,
  Frame,
  Lamp,
  LayoutGrid,
  Monitor,
  Paintbrush,
  Sofa,
  Sparkles,
  Sun,
  Trees,
  Tv,
  Utensils,
  Wind,
} from "lucide-react";
import type { PresetIconName } from "../data/presets";

const ICON_MAP = {
  sun: Sun,
  trees: Trees,
  lamp: Lamp,
  paintbrush: Paintbrush,
  sofa: Sofa,
  monitor: Monitor,
  layoutGrid: LayoutGrid,
  flame: Flame,
  blinds: Blinds,
  tv: Tv,
  sparkles: Sparkles,
  bed: Bed,
  utensils: Utensils,
  droplets: Droplets,
  wind: Wind,
  frame: Frame,
} as const;

export function PresetIcon({
  name,
  className = "h-5 w-5",
}: {
  name: PresetIconName;
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
