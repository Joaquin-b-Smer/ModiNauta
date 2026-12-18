import type { Lang } from "../i18n/translations";
import type { BudgetEstimate } from "../lib/api";

export function getDemoBudget(lang: Lang): BudgetEstimate {
  if (lang === "en") {
    return {
      summary:
        "Estimated materials for a wooden pergola (~3×2.5 m), warm Edison string lights, 4 large planters with plants, and wood sealer/hardware.",
      note: "Excludes professional installation labor and outdoor furniture, which vary widely by location.",
      arsMin: 950000,
      arsMax: 1650000,
      usdMin: 600,
      usdMax: 1060,
      exchangeRef: 1650,
      durationMs: 0,
      model: "Demo",
      isExample: true,
    };
  }

  return {
    summary:
      "Incluye materiales para pérgola de madera (~3×2,5 m), guirnalda de luces cálidas, 4 macetas grandes con plantas, protector y tornillería.",
    note: "No incluye mano de obra de instalación ni muebles de exterior, cuyos valores varían según zona y calidad.",
    arsMin: 950000,
    arsMax: 1650000,
    usdMin: 600,
    usdMax: 1060,
    exchangeRef: 1650,
    durationMs: 0,
    model: "Demo",
    isExample: true,
  };
}
