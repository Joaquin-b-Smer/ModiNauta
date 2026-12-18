export interface ModifyRequestMeta {
  presetId?: string;
  width: number;
  height: number;
  promptLength: number;
  inputBytes: number;
}

const MODEL_ID = "@cf/black-forest-labs/flux-2-klein-4b" as const;
const BUDGET_MODEL_ID = "@cf/meta/llama-3.3-70b-instruct-fp8-fast" as const;
const DEFAULT_ARS_PER_USD = 1650;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB (client compresses to ~60-200 KB)
const MIN_DIM = 256;
const MAX_DIM = 768;
const MAX_PROMPT_LENGTH = 600;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function snapDimension(value: unknown, fallback: number): number {
  const parsed = typeof value === "string" ? Number.parseInt(value, 10) : fallback;
  if (!Number.isFinite(parsed)) return fallback;
  const clamped = Math.min(MAX_DIM, Math.max(MIN_DIM, parsed));
  return Math.max(MIN_DIM, Math.round(clamped / 64) * 64);
}

function buildEditPrompt(userPrompt: string, presetPrompt?: string): string {
  const parts: string[] = [];
  if (presetPrompt && presetPrompt.trim().length > 0) {
    parts.push(presetPrompt.trim());
  }
  if (userPrompt.trim().length > 0) {
    parts.push(userPrompt.trim());
  }
  const instruction = parts.join(". ");

  return [
    "Edit the input photograph while faithfully preserving the exact same space, camera angle, perspective, walls, floor layout, natural daylight, and all untouched elements.",
    `Apply this realistic home modification seamlessly: ${instruction}.`,
    "Match existing shadows, reflections, textures, and color temperature. Photorealistic candid smartphone reference photo, no text, no watermarks, no collages.",
  ].join(" ");
}

function detectImageMime(base64: string): string {
  if (base64.startsWith("iVBORw0KGgo")) return "image/png";
  if (base64.startsWith("UklGR")) return "image/webp";
  return "image/jpeg";
}

function extractBase64Image(result: unknown): string | null {
  if (!result || typeof result !== "object") return null;
  const record = result as Record<string, unknown>;
  if (typeof record.image === "string" && record.image.length > 0) {
    return record.image;
  }
  if (record.result && typeof record.result === "object") {
    const nested = record.result as Record<string, unknown>;
    if (typeof nested.image === "string" && nested.image.length > 0) {
      return nested.image;
    }
  }
  return null;
}

function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

function classifyAiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (
    lower.includes("429") ||
    lower.includes("rate limit") ||
    lower.includes("quota") ||
    lower.includes("neuron") ||
    lower.includes("limit exceeded") ||
    lower.includes("too many requests")
  ) {
    return {
      status: 429,
      code: "QUOTA_EXCEEDED",
      message: "Se alcanzó el límite diario gratuito compartido de IA. Volvé a intentarlo más tarde o mañana.",
    };
  }

  if (
    lower.includes("nsfw") ||
    lower.includes("safety") ||
    lower.includes("content policy") ||
    lower.includes("blocked")
  ) {
    return {
      status: 422,
      code: "CONTENT_BLOCKED",
      message: "La solicitud fue bloqueada por el filtro de seguridad. Probá describiendo el cambio de otra manera.",
    };
  }

  if (
    lower.includes("auth") ||
    lower.includes("unauthorized") ||
    lower.includes("not logged in") ||
    lower.includes("remote") ||
    lower.includes("binding") ||
    lower.includes("fetch failed") ||
    lower.includes("econnrefused")
  ) {
    return {
      status: 503,
      code: "AI_UNAVAILABLE",
      message: "El motor de IA no está conectado en este entorno. Iniciá sesión en Cloudflare (`npx wrangler login`) o desplegá el Worker.",
    };
  }

  return {
    status: 502,
    code: "AI_ERROR",
    message: "No pudimos procesar la imagen en este momento. Probá nuevamente en unos segundos.",
  };
}

async function handleModify(request: Request, env: Env): Promise<Response> {
  const startedAt = Date.now();
  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    return jsonResponse(
      { code: "INVALID_CONTENT_TYPE", error: "Se esperaba multipart/form-data." },
      400
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_IMAGE_BYTES + 256 * 1024) {
      return jsonResponse(
        { code: "PAYLOAD_TOO_LARGE", error: "La imagen es demasiado pesada. Máximo 2 MB." },
        413
      );
    }
  }

  let incoming: FormData;
  try {
    incoming = await request.formData();
  } catch {
    return jsonResponse(
      { code: "INVALID_FORM_DATA", error: "No se pudieron leer los datos enviados." },
      400
    );
  }

  const imageEntry = incoming.get("image");
  if (!(imageEntry instanceof File)) {
    return jsonResponse(
      { code: "MISSING_IMAGE", error: "Tenés que subir una foto para modificarla." },
      400
    );
  }

  if (imageEntry.size === 0 || imageEntry.size > MAX_IMAGE_BYTES) {
    return jsonResponse(
      {
        code: "INVALID_IMAGE_SIZE",
        error: "La imagen debe pesar entre 1 KB y 2 MB.",
      },
      413
    );
  }

  if (!ALLOWED_MIME_TYPES.has(imageEntry.type)) {
    return jsonResponse(
      {
        code: "INVALID_IMAGE_TYPE",
        error: "Formato no soportado. Usá JPG, PNG o WebP.",
      },
      415
    );
  }

  const rawPrompt = typeof incoming.get("prompt") === "string" ? (incoming.get("prompt") as string).trim() : "";
  const rawPresetPrompt =
    typeof incoming.get("presetPrompt") === "string"
      ? (incoming.get("presetPrompt") as string).trim().slice(0, MAX_PROMPT_LENGTH)
      : "";
  const presetId =
    typeof incoming.get("presetId") === "string" ? (incoming.get("presetId") as string).slice(0, 64) : undefined;

  if (rawPrompt.length + rawPresetPrompt.length < 3) {
    return jsonResponse(
      {
        code: "MISSING_PROMPT",
        error: "Elegí una recomendación o describí qué modificación querés ver.",
      },
      400
    );
  }

  if (rawPrompt.length > MAX_PROMPT_LENGTH) {
    return jsonResponse(
      {
        code: "PROMPT_TOO_LONG",
        error: `La descripción es demasiado larga (máximo ${MAX_PROMPT_LENGTH} caracteres).`,
      },
      400
    );
  }

  const width = snapDimension(incoming.get("width"), 512);
  const height = snapDimension(incoming.get("height"), 512);
  const finalPrompt = buildEditPrompt(rawPrompt, rawPresetPrompt);

  if (!env.AI) {
    return jsonResponse(
      {
        code: "AI_UNAVAILABLE",
        error: "El binding de Cloudflare Workers AI no está configurado.",
      },
      503
    );
  }

  try {
    const aiForm = new FormData();
    aiForm.append("prompt", finalPrompt);
    aiForm.append("input_image_0", imageEntry, imageEntry.name || "input.jpg");
    aiForm.append("width", String(width));
    aiForm.append("height", String(height));

    const serialized = new Response(aiForm);
    const multipartContentType = serialized.headers.get("content-type");
    if (!serialized.body || !multipartContentType) {
      return jsonResponse({ code: "SERIALIZE_ERROR", error: "Error preparando la solicitud de IA." }, 500);
    }

    const aiResponse = await env.AI.run(MODEL_ID, {
      multipart: {
        body: serialized.body,
        contentType: multipartContentType,
      },
    });

    const base64 = extractBase64Image(aiResponse);
    if (!base64) {
      console.error(
        JSON.stringify({
          event: "modify_empty_output",
          model: MODEL_ID,
          width,
          height,
          durationMs: Date.now() - startedAt,
        })
      );
      return jsonResponse(
        { code: "EMPTY_OUTPUT", error: "El modelo no devolvió una imagen válida. Probá de nuevo." },
        502
      );
    }

    const mime = detectImageMime(base64);
    const durationMs = Date.now() - startedAt;

    console.log(
      JSON.stringify({
        event: "modify_success",
        model: MODEL_ID,
        presetId: presetId ?? null,
        width,
        height,
        inputBytes: imageEntry.size,
        durationMs,
      })
    );

    return jsonResponse({
      image: `data:${mime};base64,${base64}`,
      width,
      height,
      durationMs,
      model: "FLUX.2 [klein] 4B",
    });
  } catch (err) {
    const classified = classifyAiError(err);
    console.error(
      JSON.stringify({
        event: "modify_error",
        code: classified.code,
        status: classified.status,
        width,
        height,
        inputBytes: imageEntry.size,
        durationMs: Date.now() - startedAt,
        detail: err instanceof Error ? err.message.slice(0, 240) : "unknown",
      })
    );
    return jsonResponse({ code: classified.code, error: classified.message }, classified.status);
  }
}

function clampMoney(value: unknown, max: number): number {
  const num = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(max, Math.round(num));
}

function parseJsonObjectFromAi(raw: unknown): Record<string, unknown> | null {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const rec = raw as Record<string, unknown>;
    if ("response" in rec) {
      const inner = rec.response;
      if (inner && typeof inner === "object" && !Array.isArray(inner)) {
        return inner as Record<string, unknown>;
      }
      if (typeof inner === "string") {
        const parsed = parseJsonString(inner);
        if (parsed) return parsed;
      }
    }
    if (rec.result && typeof rec.result === "object" && !Array.isArray(rec.result)) {
      const nested = parseJsonObjectFromAi(rec.result);
      if (nested) return nested;
    }
    if (Array.isArray(rec.choices) && rec.choices.length > 0) {
      const first = rec.choices[0] as Record<string, unknown> | undefined;
      const msg = first?.message as Record<string, unknown> | undefined;
      if (typeof msg?.content === "string") {
        const parsed = parseJsonString(msg.content);
        if (parsed) return parsed;
      }
      if (typeof first?.text === "string") {
        const parsed = parseJsonString(first.text);
        if (parsed) return parsed;
      }
    }
    if ("arsMin" in rec || "usdMin" in rec) return rec;
  }
  if (typeof raw === "string") {
    return parseJsonString(raw);
  }
  return null;
}

function parseJsonString(text: string): Record<string, unknown> | null {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return null;
  try {
    const parsed: unknown = JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

async function handleBudget(request: Request, env: Env): Promise<Response> {
  const startedAt = Date.now();
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return jsonResponse({ code: "INVALID_JSON", error: "Cuerpo JSON inválido." }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ code: "INVALID_JSON", error: "No se pudo leer la solicitud JSON." }, 400);
  }

  const presetTitle = typeof body.presetTitle === "string" ? body.presetTitle.trim().slice(0, 120) : "";
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 600) : "";
  const lang = body.lang === "en" ? "en" : "es";

  const combined = [presetTitle, description].filter(Boolean).join(" — ");
  if (combined.length < 3) {
    return jsonResponse(
      {
        code: "MISSING_DESCRIPTION",
        error: "Elegí una idea o describí la modificación para estimar el presupuesto.",
      },
      400
    );
  }

  if (!env.AI) {
    return jsonResponse(
      { code: "AI_UNAVAILABLE", error: "El binding de Cloudflare Workers AI no está configurado." },
      503
    );
  }

  const systemPrompt = [
    "You are an expert 2026 home-improvement cost estimator for ModiNauta.",
    "Given a requested room/space modification, estimate the TOTAL retail cost range (materials/products only, excluding optional professional labor unless specifically requested) in TWO markets separately:",
    `1) Argentina in Argentine Pesos (ARS), based on typical 2026 Mercado Libre Argentina retail prices (exchange reference: ${DEFAULT_ARS_PER_USD} ARS = 1 USD).`,
    "2) International/US in US Dollars (USD), based on typical 2026 Amazon.com retail prices.",
    "CRITICAL PRICING RULES:",
    "- Use FULL integers with ALL zeros (example: 950000 for 950 thousand ARS, NEVER 950). Round ARS to the nearest 1000 and USD to whole integers.",
    "- Keep ARS consistent with 2026 Argentine prices (roughly 0.9x to 1.4x of USD * 1650 for goods).",
    "- Do NOT include URLs, store links, or itemized line lists—only the combined total range, a brief 1-sentence summary of what the estimate covers, and a short practical 1-sentence tip.",
    "2026 REAL-WORLD REFERENCE ANCHORS (do NOT underestimate!):",
    "- Wooden pergola kit (~3x2.5m): $420-$800 USD | 700000-1300000 ARS",
    "- Outdoor LED Edison string lights (10m): $22-$40 USD | 38000-68000 ARS",
    "- Large planter pot (1 unit): $18-$45 USD | 28000-65000 ARS (4 units = $72-$180 USD | 112000-260000 ARS)",
    "- Medium/large indoor or patio plant (1 unit): $15-$40 USD | 20000-55000 ARS",
    "- 20L interior latex paint bucket: $70-$130 USD | 110000-210000 ARS",
    "- Compact home-office desk: $110-$260 USD | 180000-420000 ARS",
    "- Wall-mounted mini-split AC unit (3000 frig): $550-$950 USD | 900000-1600000 ARS",
    `Write "summary" and "note" in ${lang === "en" ? "English" : "Rioplatense Spanish"}.`,
    "Output ONLY raw valid JSON (no markdown, no comments) with this exact schema:",
    '{"summary":"string","note":"string","arsMin":0,"arsMax":0,"usdMin":0,"usdMax":0}',
  ].join("\n");

  try {
    const aiResult = await env.AI.run(BUDGET_MODEL_ID, {
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Modification requested: ${combined}`,
        },
      ],
      max_tokens: 450,
      temperature: 0.2,
    });

    const parsed = parseJsonObjectFromAi(aiResult);
    let arsMin = clampMoney(parsed?.arsMin, 500_000_000);
    let arsMax = clampMoney(parsed?.arsMax, 500_000_000);
    let usdMin = clampMoney(parsed?.usdMin, 500_000);
    let usdMax = clampMoney(parsed?.usdMax, 500_000);

    if (usdMin === 0 && arsMin > 0) usdMin = Math.max(1, Math.round(arsMin / DEFAULT_ARS_PER_USD));
    if (usdMax === 0 && arsMax > 0) usdMax = Math.max(usdMin, Math.round(arsMax / DEFAULT_ARS_PER_USD));
    // Guard against outdated/pre-inflation ARS figures from the LLM
    if (usdMin > 0 && (arsMin === 0 || arsMin < usdMin * DEFAULT_ARS_PER_USD * 0.75)) {
      arsMin = Math.max(1000, Math.round((usdMin * DEFAULT_ARS_PER_USD) / 1000) * 1000);
    }
    if (usdMax > 0 && (arsMax === 0 || arsMax < usdMax * DEFAULT_ARS_PER_USD * 0.75)) {
      arsMax = Math.max(arsMin, Math.round((usdMax * DEFAULT_ARS_PER_USD) / 1000) * 1000);
    }
    if (arsMax < arsMin) [arsMin, arsMax] = [arsMax, arsMin];
    if (usdMax < usdMin) [usdMin, usdMax] = [usdMax, usdMin];

    if (arsMin === 0 && usdMin === 0) {
      let preview = "";
      try {
        preview = JSON.stringify(aiResult).slice(0, 400);
      } catch {
        preview = String(aiResult).slice(0, 400);
      }
      console.error(
        JSON.stringify({
          event: "budget_empty_output",
          model: BUDGET_MODEL_ID,
          durationMs: Date.now() - startedAt,
          keys: aiResult && typeof aiResult === "object" ? Object.keys(aiResult) : [],
          preview,
        })
      );
      return jsonResponse(
        { code: "EMPTY_BUDGET", error: "No pudimos calcular el presupuesto estimado. Probá de nuevo." },
        502
      );
    }

    const durationMs = Date.now() - startedAt;
    console.log(
      JSON.stringify({
        event: "budget_success",
        model: BUDGET_MODEL_ID,
        arsMin,
        arsMax,
        usdMin,
        usdMax,
        lang,
        durationMs,
      })
    );

    return jsonResponse({
      summary:
        typeof parsed?.summary === "string" && parsed.summary.trim()
          ? parsed.summary.trim().slice(0, 240)
          : combined,
      note:
        typeof parsed?.note === "string" && parsed.note.trim()
          ? parsed.note.trim().slice(0, 240)
          : "",
      arsMin,
      arsMax,
      usdMin,
      usdMax,
      exchangeRef: DEFAULT_ARS_PER_USD,
      durationMs,
      model: "Llama 3.3 70B",
    });
  } catch (err) {
    const classified = classifyAiError(err);
    console.error(
      JSON.stringify({
        event: "budget_error",
        code: classified.code,
        status: classified.status,
        durationMs: Date.now() - startedAt,
        detail: err instanceof Error ? err.message.slice(0, 240) : "unknown",
      })
    );
    return jsonResponse({ code: classified.code, error: classified.message }, classified.status);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      return jsonResponse({
        ok: true,
        app: "ModiNauta",
        version: "1.0.0",
        model: MODEL_ID,
        budgetModel: BUDGET_MODEL_ID,
        aiBound: Boolean(env.AI),
        limits: {
          maxImageBytes: MAX_IMAGE_BYTES,
          minDimension: MIN_DIM,
          maxDimension: MAX_DIM,
          maxPromptLength: MAX_PROMPT_LENGTH,
        },
      });
    }

    if (url.pathname === "/api/modify") {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204 });
      }
      if (request.method !== "POST") {
        return jsonResponse({ code: "METHOD_NOT_ALLOWED", error: "Método no permitido." }, 405, {
          allow: "POST, OPTIONS",
        });
      }
      return handleModify(request, env);
    }

    if (url.pathname === "/api/budget") {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204 });
      }
      if (request.method !== "POST") {
        return jsonResponse({ code: "METHOD_NOT_ALLOWED", error: "Método no permitido." }, 405, {
          allow: "POST, OPTIONS",
        });
      }
      return handleBudget(request, env);
    }

    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
