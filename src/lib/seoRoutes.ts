import type { Lang } from "../i18n/translations";
import type { RoomCategory } from "../data/presets";

export const SITE_URL = "https://modinauta.joapps.com.ar";

export interface SeoRouteDefinition {
  key: string;
  lang: Lang;
  path: string;
  altEsPath: string;
  altEnPath: string;
  title: string;
  description: string;
  keywords: string;
  h1Before: string;
  h1Highlight: string;
  h1After: string;
  subtitle: string;
  shortLabel: string;
  category?: RoomCategory;
}

export const SEO_ROUTES: SeoRouteDefinition[] = [
  {
    key: "home",
    lang: "es",
    path: "/",
    altEsPath: "/",
    altEnPath: "/en",
    title: "ModiNauta by JoApps — Imaginá cambios en tus espacios con IA (Gratis)",
    description:
      "Subí una foto de tu comedor, habitación, terraza, cocina o baño, elegí entre 18 ideas o escribí tu cambio y mirá el Antes/Después con IA gratis. Incluye presupuesto estimativo en ARS y USD, sin registro y sin guardar tus fotos.",
    keywords:
      "remodelar casa con ia gratis, diseño de interiores ia gratis, cambiar decoracion con foto, simulador de remodelacion online, presupuesto remodelacion ia, modinauta joapps",
    h1Before: "Imaginá cómo quedaría tu ",
    h1Highlight: "espacio",
    h1After: " antes de hacer el cambio.",
    subtitle:
      "Subí una foto del comedor, la habitación, la terraza o el rincón que quieras. Elegí una idea lista o escribí qué querés agregar y obtené una referencia liviana en segundos, ideal para guardar en el celular.",
    shortLabel: "Diseño de Espacios IA",
    category: "all",
  },
  {
    key: "home",
    lang: "en",
    path: "/en",
    altEsPath: "/",
    altEnPath: "/en",
    title: "ModiNauta by JoApps — Free AI Room & Space Makeover Preview",
    description:
      "Upload a photo of your living room, bedroom, patio, kitchen, or bathroom, pick from 18 ready-made presets or write your own idea, and preview Before/After edits with free AI. Includes estimated ARS/USD budget, zero sign-up, and photos never stored.",
    keywords:
      "free ai room redesign, ai interior design from photo, home makeover simulator free, ai patio design, renovation budget estimator ai, modinauta joapps",
    h1Before: "Picture how your ",
    h1Highlight: "space",
    h1After: " could look before making changes.",
    subtitle:
      "Upload a photo of your living room, bedroom, patio, or any corner. Pick a ready-made idea or describe what you want to add and get a lightweight reference in seconds—built for your phone.",
    shortLabel: "AI Space Makeover",
    category: "all",
  },
  {
    key: "terraza",
    lang: "es",
    path: "/disenar-terraza-patio-ia",
    altEsPath: "/disenar-terraza-patio-ia",
    altEnPath: "/en/ai-patio-terrace-design",
    title: "Diseñar Terraza y Patio con IA Gratis (Pérgola, Parrilla, Deck) — ModiNauta",
    description:
      "Probá cómo quedaría una pérgola de madera, guirnalda de luces, parrilla/chulengo o césped sintético con deck en la foto de tu patio o terraza. Gratis, sin registro y con presupuesto orientativo.",
    keywords:
      "diseñar patio con ia gratis, simulador pergola madera foto, decorar terraza con ia, poner parrilla en patio ia, cesped y deck simulador",
    h1Before: "Diseñá tu ",
    h1Highlight: "terraza o patio",
    h1After: " con IA antes de construir.",
    subtitle:
      "Visualizá pérgolas de madera, luces cálidas, parrillas o deck sobre la foto real de tu espacio exterior y calculá un presupuesto orientativo al instante.",
    shortLabel: "Terraza y Patio con IA",
    category: "terraza",
  },
  {
    key: "terraza",
    lang: "en",
    path: "/en/ai-patio-terrace-design",
    altEsPath: "/disenar-terraza-patio-ia",
    altEnPath: "/en/ai-patio-terrace-design",
    title: "Free AI Patio & Terrace Design from Photo (Pergola, BBQ, Deck) — ModiNauta",
    description:
      "Preview a wooden pergola, warm string lights, outdoor BBQ grill, or turf and wood deck on your own patio photo using free AI. No sign-up, photos never stored, plus budget estimate.",
    keywords:
      "ai patio design free, wooden pergola preview photo, terrace makeover ai, outdoor grill visualizer, backyard deck ai",
    h1Before: "Design your ",
    h1Highlight: "patio or terrace",
    h1After: " with free AI before building.",
    subtitle:
      "Preview slatted wood pergolas, string lights, built-in grills, or turf and decking directly on a photo of your outdoor space plus an instant budget estimate.",
    shortLabel: "AI Patio & Terrace",
    category: "terraza",
  },
  {
    key: "living",
    lang: "es",
    path: "/remodelar-living-comedor-ia",
    altEsPath: "/remodelar-living-comedor-ia",
    altEnPath: "/en/ai-living-room-makeover",
    title: "Remodelar Living y Comedor con IA Gratis desde una Foto — ModiNauta",
    description:
      "Visualizá varillado de madera, rack y TV, estantes flotantes, alfombra, pintura blanco cálido o piso símil madera en tu living o comedor en segundos y gratis.",
    keywords:
      "remodelar living con ia gratis, simulador varillado madera, decorar comedor con foto ia, cambiar piso con ia, pintar paredes con ia",
    h1Before: "Remodelá tu ",
    h1Highlight: "living o comedor",
    h1After: " con IA desde una foto.",
    subtitle:
      "Probá varillado de madera, muebles rack de TV, estantes flotantes, cortinas roller o pisos símil madera y compará el Antes/Después al instante.",
    shortLabel: "Living y Comedor con IA",
    category: "comedor",
  },
  {
    key: "living",
    lang: "en",
    path: "/en/ai-living-room-makeover",
    altEsPath: "/remodelar-living-comedor-ia",
    altEnPath: "/en/ai-living-room-makeover",
    title: "Free AI Living Room Makeover from Photo — ModiNauta by JoApps",
    description:
      "Test wood slat accent walls, TV consoles, floating shelves, woven rugs, warm white paint, or light oak flooring on your real living room photo for free with AI.",
    keywords:
      "ai living room makeover free, wood slat wall visualizer, redesign living room photo, change floor color ai, repaint walls ai",
    h1Before: "Redesign your ",
    h1Highlight: "living room",
    h1After: " with free AI from a photo.",
    subtitle:
      "Preview wood slat accent walls, modern TV consoles, floating shelves, roller blinds, or oak flooring and slide to compare Before/After.",
    shortLabel: "AI Living Room",
    category: "comedor",
  },
  {
    key: "habitacion",
    lang: "es",
    path: "/remodelar-habitacion-ia",
    altEsPath: "/remodelar-habitacion-ia",
    altEnPath: "/en/ai-bedroom-redesign",
    title: "Decorar y Remodelar Habitación con IA Gratis — ModiNauta by JoApps",
    description:
      "Mirá cómo quedaría un respaldo de cama tapizado, un rincón escritorio home office o un aire acondicionado split en la foto de tu dormitorio. 100% gratis y sin registro.",
    keywords:
      "remodelar habitacion con ia gratis, decorar dormitorio foto ia, simular escritorio home office, respaldo de cama simulador ia",
    h1Before: "Renová tu ",
    h1Highlight: "habitación o dormitorio",
    h1After: " con ideas de IA.",
    subtitle:
      "Probá respaldos tapizados, escritorios compactos para home office, iluminación cálida o aire split directamente sobre la foto de tu cuarto.",
    shortLabel: "Habitación con IA",
    category: "habitacion",
  },
  {
    key: "habitacion",
    lang: "en",
    path: "/en/ai-bedroom-redesign",
    altEsPath: "/remodelar-habitacion-ia",
    altEnPath: "/en/ai-bedroom-redesign",
    title: "Free AI Bedroom Redesign & Decor Preview — ModiNauta by JoApps",
    description:
      "Preview an upholstered headboard, compact home-office desk setup, warm lighting, or mini-split AC on your bedroom photo for free with AI and zero sign-up.",
    keywords:
      "ai bedroom redesign free, bedroom decor preview photo, home office corner visualizer, headboard preview ai",
    h1Before: "Refresh your ",
    h1Highlight: "bedroom",
    h1After: " with instant free AI previews.",
    subtitle:
      "Try upholstered headboards, tidy desk setups, warmer lighting, or mini-split AC units directly on your real bedroom photo.",
    shortLabel: "AI Bedroom Redesign",
    category: "habitacion",
  },
  {
    key: "cocina",
    lang: "es",
    path: "/remodelar-cocina-ia",
    altEsPath: "/remodelar-cocina-ia",
    altEnPath: "/en/ai-kitchen-remodel",
    title: "Simulador de Remodelación de Cocina con IA Gratis — ModiNauta",
    description:
      "Imaginá una barra desayunadora, nueva iluminación, pintura o piso vinílico en tu cocina a partir de una foto del celular. Gratis, rápido y sin guardar tus imágenes.",
    keywords:
      "remodelar cocina con ia gratis, simulador barra desayunadora, diseño cocina ia foto, renovar cocina online gratis",
    h1Before: "Imaginá cambios en tu ",
    h1Highlight: "cocina",
    h1After: " antes de comprar nada.",
    subtitle:
      "Visualizá barras desayunadoras, nueva pintura, pisos símil madera o mejor iluminación sobre tu propia cocina en segundos.",
    shortLabel: "Cocina con IA",
    category: "cocina",
  },
  {
    key: "cocina",
    lang: "en",
    path: "/en/ai-kitchen-remodel",
    altEsPath: "/remodelar-cocina-ia",
    altEnPath: "/en/ai-kitchen-remodel",
    title: "Free AI Kitchen Remodel Visualizer from Photo — ModiNauta by JoApps",
    description:
      "Preview a breakfast bar, new lighting, matte paint, or vinyl plank flooring in your kitchen from a phone photo. Free, lightweight, and photos never stored.",
    keywords:
      "ai kitchen remodel free, breakfast bar visualizer, kitchen makeover from photo, free kitchen design ai",
    h1Before: "Preview updates in your ",
    h1Highlight: "kitchen",
    h1After: " before buying materials.",
    subtitle:
      "Test breakfast bars, fresh wall paint, oak plank flooring, or warm lighting directly on your own kitchen photo in seconds.",
    shortLabel: "AI Kitchen Remodel",
    category: "cocina",
  },
  {
    key: "bano",
    lang: "es",
    path: "/remodelar-bano-ia",
    altEsPath: "/remodelar-bano-ia",
    altEnPath: "/en/ai-bathroom-makeover",
    title: "Remodelar Baño con IA Gratis (Espejo LED, Luz, Pintura) — ModiNauta",
    description:
      "Probá un espejo redondo con luz LED, nueva iluminación cálida o cambios en tu baño desde una foto sin registrarte ni guardar tus imágenes.",
    keywords:
      "remodelar bano con ia gratis, espejo led simulador foto, renovar bano online ia, diseno bano ia gratis",
    h1Before: "Visualizá tu ",
    h1Highlight: "baño renovado",
    h1After: " en segundos con IA.",
    subtitle:
      "Subí una foto de tu baño y probá espejos redondos con LED, mejor iluminación o cambios personalizados manteniendo la distribución real.",
    shortLabel: "Baño con IA",
    category: "bano",
  },
  {
    key: "bano",
    lang: "en",
    path: "/en/ai-bathroom-makeover",
    altEsPath: "/remodelar-bano-ia",
    altEnPath: "/en/ai-bathroom-makeover",
    title: "Free AI Bathroom Makeover Preview (LED Mirror, Lighting) — ModiNauta",
    description:
      "Preview a round backlit LED mirror, warmer lighting, or custom upgrades on your bathroom photo for free with AI. Zero sign-up and no photo storage.",
    keywords:
      "ai bathroom makeover free, led mirror preview photo, bathroom remodel visualizer ai, free bathroom design ai",
    h1Before: "Preview your ",
    h1Highlight: "bathroom makeover",
    h1After: " in seconds with AI.",
    subtitle:
      "Upload a photo of your bathroom to test backlit LED mirrors, warmer lighting, or custom changes while keeping your existing layout.",
    shortLabel: "AI Bathroom Makeover",
    category: "bano",
  },
  {
    key: "presupuesto",
    lang: "es",
    path: "/presupuesto-remodelacion-ia",
    altEsPath: "/presupuesto-remodelacion-ia",
    altEnPath: "/en/ai-renovation-budget-estimator",
    title: "Presupuesto Estimativo de Remodelación con IA (ARS y USD) — ModiNauta",
    description:
      "Calculá un rango orientativo de costos de materiales con IA para tu reforma en pesos argentinos (ref. Mercado Libre) y dólares (ref. Amazon) junto a la vista Antes/Después.",
    keywords:
      "presupuesto remodelacion ia, cuanto sale hacer una pergola, calcular materiales reforma argentina, estimador costos remodelacion gratis",
    h1Before: "Calculá el ",
    h1Highlight: "presupuesto estimativo",
    h1After: " de tu reforma con IA.",
    subtitle:
      "Obtené un rango orientativo de materiales en pesos argentinos (ref. Mercado Libre) y dólares (ref. Amazon) mientras visualizás cómo quedaría el cambio.",
    shortLabel: "Presupuesto ARS / USD",
    category: "all",
  },
  {
    key: "presupuesto",
    lang: "en",
    path: "/en/ai-renovation-budget-estimator",
    altEsPath: "/presupuesto-remodelacion-ia",
    altEnPath: "/en/ai-renovation-budget-estimator",
    title: "Free AI Renovation Budget Estimator (ARS & USD) — ModiNauta by JoApps",
    description:
      "Estimate an indicative materials cost range with AI for your room makeover in US Dollars (Amazon ref.) and Argentine Pesos (Mercado Libre ref.) alongside your Before/After preview.",
    keywords:
      "ai renovation budget estimator, home makeover cost calculator free, pergola material cost estimate, room remodel budget ai",
    h1Before: "Estimate your ",
    h1Highlight: "renovation budget",
    h1After: " with free AI.",
    subtitle:
      "Get an indicative materials cost range in US Dollars (Amazon ref.) and Argentine Pesos (Mercado Libre ref.) paired with your Before/After room preview.",
    shortLabel: "Budget Estimator (USD/ARS)",
    category: "all",
  },
];

export const SEO_FAQS: Record<Lang, Array<{ q: string; a: string }>> = {
  es: [
    {
      q: "¿Es realmente gratis y sin registro?",
      a: "Sí. ModiNauta funciona sin crear cuenta, sin tarjeta y sin pedirte tu API key. Usa la cuota diaria gratuita de Cloudflare Workers AI (con el modelo liviano FLUX.2 Klein 4B).",
    },
    {
      q: "¿Guardan las fotos de mi casa?",
      a: "No. Antes de enviarla, tu navegador reduce y comprime la foto (~80–180 KB). El servidor la pasa directo al modelo de IA en memoria y te devuelve el resultado sin guardarla.",
    },
    {
      q: "¿Cómo funciona el presupuesto estimativo?",
      a: "Calcula un rango orientativo aproximado de materiales con IA para la modificación elegida en pesos argentinos (ref. Mercado Libre) y en dólares (ref. Amazon), listo para copiar.",
    },
    {
      q: "¿Por qué la calidad es liviana y no en 4K?",
      a: "Está pensada como una referencia rápida y gratuita para mirar en el celular (512–768 px), ahorrando datos móviles y permitiendo que cada edición tarde apenas unos segundos.",
    },
  ],
  en: [
    {
      q: "Is it really free with no sign-up?",
      a: "Yes. ModiNauta requires no account, credit card, or API key. It runs on Cloudflare Workers AI's daily free tier using the lightweight FLUX.2 Klein 4B model.",
    },
    {
      q: "Do you store photos of my home?",
      a: "No. Your browser first shrinks and compresses the photo (~80–180 KB). The Worker sends it ephemerally to the AI model in memory and returns the result immediately with zero storage.",
    },
    {
      q: "How does the estimated budget feature work?",
      a: "It calculates an indicative AI materials cost range for your chosen modification in US Dollars (Amazon ref.) and Argentine Pesos (Mercado Libre ref.), ready to copy and share.",
    },
    {
      q: "Why lightweight resolution instead of 4K?",
      a: "ModiNauta is built as a fast, free reference tool for your phone (512–768 px), saving mobile data and keeping each AI edit down to just a few seconds.",
    },
  ],
};

export function normalizePathname(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

export function matchSeoRoute(pathname: string): SeoRouteDefinition {
  const norm = normalizePathname(pathname).toLowerCase();
  const exact = SEO_ROUTES.find((r) => r.path.toLowerCase() === norm);
  if (exact) return exact;
  if (norm.startsWith("/en")) {
    return SEO_ROUTES.find((r) => r.path === "/en")!;
  }
  return SEO_ROUTES[0];
}

export function buildModiNautaJsonLd(route: SeoRouteDefinition) {
  const canonicalUrl = route.path === "/" ? SITE_URL : `${SITE_URL}${route.path}`;
  const isEs = route.lang === "es";
  const faqs = SEO_FAQS[route.lang];

  return [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "ModiNauta by JoApps",
      alternateName: "ModiNauta",
      url: canonicalUrl,
      image: `${SITE_URL}/og-cover.png`,
      applicationCategory: "DesignApplication",
      operatingSystem: "Any (Web Browser)",
      inLanguage: route.lang,
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: isEs
        ? [
            "18 ideas y presets listos para comedor, habitación, terraza, cocina y baño",
            "Instrucciones libres para describir cualquier cambio con tus palabras",
            "Comparador interactivo Antes / Después deslizable e historial en sesión",
            "Presupuesto estimativo con IA en ARS (Mercado Libre) y USD (Amazon)",
            "Compresión previa en el navegador (512–768 px) y procesamiento efímero sin guardar fotos",
            "Descarga en JPG y compartir directo desde el celular",
          ]
        : [
            "18 ready-made presets for living room, bedroom, patio, kitchen, and bathroom",
            "Custom free-text prompts to describe any makeover in plain words",
            "Interactive Before / After comparison slider and session version history",
            "AI-estimated materials budget in USD (Amazon ref.) and ARS (Mercado Libre ref.)",
            "Browser-side resizing (512–768 px) and ephemeral AI processing with zero photo storage",
            "JPG download and one-tap mobile sharing",
          ],
      description: route.description,
      creator: {
        "@type": "Organization",
        name: "JoApps",
        url: "https://joapps.com.ar",
      },
      publisher: {
        "@type": "Organization",
        name: "JoApps",
        url: "https://joapps.com.ar",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
    },
  ];
}
