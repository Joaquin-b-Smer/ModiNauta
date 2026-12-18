export type RoomCategory =
  | "all"
  | "comedor"
  | "habitacion"
  | "terraza"
  | "cocina"
  | "bano"
  | "general";

export type PresetIconName =
  | "sun"
  | "trees"
  | "lamp"
  | "paintbrush"
  | "sofa"
  | "monitor"
  | "layoutGrid"
  | "flame"
  | "blinds"
  | "tv"
  | "sparkles"
  | "bed"
  | "utensils"
  | "droplets"
  | "wind"
  | "frame";

export interface ModificationPreset {
  id: string;
  category: Exclude<RoomCategory, "all">;
  icon: PresetIconName;
  es: {
    title: string;
    desc: string;
  };
  en: {
    title: string;
    desc: string;
  };
  prompt: string;
}

export const ROOM_CATEGORIES: RoomCategory[] = [
  "all",
  "comedor",
  "habitacion",
  "terraza",
  "cocina",
  "bano",
  "general",
];

export const MODIFICATION_PRESETS: ModificationPreset[] = [
  {
    id: "pergola-madera",
    category: "terraza",
    icon: "sun",
    es: {
      title: "Pérgola de madera",
      desc: "Sumá una pérgola abierta con tirantes de madera natural y sombra suave.",
    },
    en: {
      title: "Wooden pergola",
      desc: "Add an open slatted natural-wood pergola casting soft natural shade.",
    },
    prompt:
      "Add a sturdy natural warm-toned wooden pergola overhead with clean slatted beams, casting realistic dappled shadows on the terrace floor, anchored naturally to the existing walls or floor",
  },
  {
    id: "guirnalda-luces",
    category: "terraza",
    icon: "lamp",
    es: {
      title: "Luces cálidas y macetas",
      desc: "Guirnalda de luces estilo kermesse y plantas grandes en macetas de cemento.",
    },
    en: {
      title: "Warm string lights & plants",
      desc: "Festoon warm string lights plus lush potted plants in concrete planters.",
    },
    prompt:
      "Hang cozy warm-white Edison bulb string lights across the outdoor space and place a curated group of lush green leafy plants in modern matte charcoal and terracotta planters along the edges",
  },
  {
    id: "parrilla-compacta",
    category: "terraza",
    icon: "flame",
    es: {
      title: "Parrilla / chulengo",
      desc: "Integrá una parrilla moderna de material o chulengo en un rincón libre.",
    },
    en: {
      title: "Built-in BBQ grill",
      desc: "Fit a compact modern brick/steel outdoor grill along an empty wall.",
    },
    prompt:
      "Add a neat, compact Argentine-style built-in outdoor BBQ grill (parrilla) in matte black steel and light concrete along the most suitable empty wall, keeping plenty of walking space",
  },
  {
    id: "cesped-sintetico",
    category: "terraza",
    icon: "trees",
    es: {
      title: "Césped y deck de madera",
      desc: "Cubrí el piso con césped sintético prolijo y un sector de deck.",
    },
    en: {
      title: "Turf & wood deck",
      desc: "Cover the floor with realistic turf paired with a warm wood deck area.",
    },
    prompt:
      "Replace the terrace floor with neat realistic short green artificial grass combined with a small warm wooden deck walkway section, preserving all walls and boundaries",
  },
  {
    id: "pintar-blanco-calido",
    category: "general",
    icon: "paintbrush",
    es: {
      title: "Paredes blanco cálido",
      desc: "Renová las paredes con pintura mate blanco roto o arena suave.",
    },
    en: {
      title: "Warm white walls",
      desc: "Repaint the walls in a clean matte warm off-white or soft sand tone.",
    },
    prompt:
      "Freshly repaint the main walls in a clean, smooth matte warm off-white / soft sand tone, keeping original trim, outlets, windows, and realistic lighting",
  },
  {
    id: "pared-acento-madera",
    category: "comedor",
    icon: "layoutGrid",
    es: {
      title: "Varillado de madera",
      desc: "Agregá un panel de listones de madera (wall panel) en la pared principal.",
    },
    en: {
      title: "Wood slat accent wall",
      desc: "Install vertical natural oak wood slats on the main focal wall.",
    },
    prompt:
      "Add a modern vertical natural oak wood slat accent wall panel (varillado) covering a clean section of the main visible wall, keeping the rest of the room untouched",
  },
  {
    id: "estanteria-flotante",
    category: "comedor",
    icon: "frame",
    es: {
      title: "Estantes flotantes",
      desc: "Colocá repisas de madera con libros, plantas pequeñas y cuadros.",
    },
    en: {
      title: "Floating shelves",
      desc: "Mount warm wood floating shelves styled with books and small plants.",
    },
    prompt:
      "Mount three clean minimalist natural wood floating shelves on the clearest empty wall, neatly styled with a few books, small ceramic items, and a trailing green pothos plant",
  },
  {
    id: "rack-tv",
    category: "comedor",
    icon: "tv",
    es: {
      title: "Mueble rack y TV",
      desc: "Sumá un rack bajo minimalista en madera y blanco con televisor montado.",
    },
    en: {
      title: "TV console & mounted TV",
      desc: "Add a low modern wood-and-white media console with a wall-mounted TV.",
    },
    prompt:
      "Add a sleek low-profile Nordic wood-and-matte-white TV console against the empty focal wall with a slim flat-screen TV neatly mounted above it, no messy visible cables",
  },
  {
    id: "alfombra-living",
    category: "comedor",
    icon: "sofa",
    es: {
      title: "Alfombra y almohadones",
      desc: "Sumá una alfombra tejida clara y textiles cálidos para suavizar el ambiente.",
    },
    en: {
      title: "Woven rug & cushions",
      desc: "Add a soft textured beige area rug and cozy neutral cushions.",
    },
    prompt:
      "Place a soft textured light beige woven area rug centered appropriately on the floor, and add a few cozy neutral linen throw pillows and a folded knit blanket if seating is present",
  },
  {
    id: "escritorio-home-office",
    category: "habitacion",
    icon: "monitor",
    es: {
      title: "Rincón escritorio",
      desc: "Armá un escritorio compacto de madera con silla ergonómica y lámpara.",
    },
    en: {
      title: "Compact desk setup",
      desc: "Add a minimalist wooden desk, comfortable chair, and warm desk lamp.",
    },
    prompt:
      "Add a compact, tidy home-office desk in light wood and matte black legs in an available corner or against an empty wall, paired with a minimalist ergonomic chair and a small warm desk lamp",
  },
  {
    id: "respaldo-cama",
    category: "habitacion",
    icon: "bed",
    es: {
      title: "Respaldo y mesas de luz",
      desc: "Agregá un respaldo tapizado en lino beige y dos mesitas con veladores.",
    },
    en: {
      title: "Upholstered headboard",
      desc: "Add a soft beige linen headboard with matching nightstands and lamps.",
    },
    prompt:
      "Add a modern upholstered light beige linen headboard behind the bed along with two compact wooden nightstands and small warm bedside table lamps",
  },
  {
    id: "cortinas-roller",
    category: "general",
    icon: "blinds",
    es: {
      title: "Cortinas roller / blackout",
      desc: "Instalá cortinas roller sunscreen o de tela blanca caída al piso.",
    },
    en: {
      title: "Roller blinds / curtains",
      desc: "Install clean modern white roller blinds or soft floor-length drapes.",
    },
    prompt:
      "Install neat modern light-filtering white roller blinds (or soft sheer white floor-length linen curtains) cleanly fitted to the visible window frames, preserving natural daylight",
  },
  {
    id: "iluminacion-calida",
    category: "general",
    icon: "sparkles",
    es: {
      title: "Mejor iluminación",
      desc: "Sumá luz cálida, una lámpara de pie o spots modernos en el techo.",
    },
    en: {
      title: "Warmer lighting",
      desc: "Add soft warm recessed ceiling spots or a sleek modern floor lamp.",
    },
    prompt:
      "Improve the room lighting by adding subtle warm LED recessed ceiling lights and a sleek slim matte-black floor lamp with a soft warm glow in a corner, keeping the room natural and realistic",
  },
  {
    id: "piso-madera-vinilico",
    category: "general",
    icon: "layoutGrid",
    es: {
      title: "Piso símil madera",
      desc: "Cambiá el piso actual por tablones vinílicos o flotantes color roble claro.",
    },
    en: {
      title: "Light oak wood floor",
      desc: "Swap the existing floor for matte light oak plank flooring.",
    },
    prompt:
      "Replace the existing floor surface with matte light-oak wood-look vinyl plank flooring laid in realistic perspective, matching baseboards and shadows under every piece of furniture",
  },
  {
    id: "plantas-interior",
    category: "general",
    icon: "trees",
    es: {
      title: "Plantas de interior",
      desc: "Agregá 2 o 3 plantas grandes (ficus, monstera) en macetas minimalistas.",
    },
    en: {
      title: "Indoor greenery",
      desc: "Place 2–3 lush indoor plants (ficus, monstera) in minimalist pots.",
    },
    prompt:
      "Add two or three healthy lush indoor plants such as a tall ficus lyrata or monstera in simple matte white, ceramic, or woven basket planters placed naturally in empty corners",
  },
  {
    id: "aire-acondicionado",
    category: "habitacion",
    icon: "wind",
    es: {
      title: "Aire acondicionado split",
      desc: "Visualizá cómo queda una unidad split blanca instalada en la parte alta.",
    },
    en: {
      title: "Mini-split AC unit",
      desc: "Preview a sleek white wall-mounted mini-split AC unit high on the wall.",
    },
    prompt:
      "Mount a clean modern slim white wall-mounted mini-split air conditioner unit high on the most logical interior wall, neatly installed with no visible exterior pipes",
  },
  {
    id: "isla-barra-cocina",
    category: "cocina",
    icon: "utensils",
    es: {
      title: "Barra desayunadora",
      desc: "Agregá una barra de madera con dos banquetas altas modernas.",
    },
    en: {
      title: "Breakfast bar & stools",
      desc: "Add a warm wood breakfast bar with two sleek counter stools.",
    },
    prompt:
      "Add a compact wooden breakfast bar counter with two sleek minimalist black-and-wood bar stools neatly integrated into the kitchen space without blocking walkways",
  },
  {
    id: "espejo-led-bano",
    category: "bano",
    icon: "droplets",
    es: {
      title: "Espejo redondo con LED",
      desc: "Cambiá el espejo por uno redondo con luz cálida trasera y estante simple.",
    },
    en: {
      title: "Round LED mirror",
      desc: "Upgrade to a backlit round LED mirror with a clean slim shelf.",
    },
    prompt:
      "Install a modern frameless round bathroom mirror with a soft warm backlit LED halo above the sink vanity, keeping all existing tiles, plumbing, and layout",
  },
];
