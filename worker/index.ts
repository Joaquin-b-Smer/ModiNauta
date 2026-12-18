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
const DEFAULT_ALLOWED_ORIGINS = ["https://modinauta.joapps.com.ar"];
const DEFAULT_MODIFY_PER_MIN = 6;
const DEFAULT_MODIFY_PER_DAY = 40;
const DEFAULT_BUDGET_PER_MIN = 10;
const DEFAULT_BUDGET_PER_DAY = 50;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB (client compresses to ~60-200 KB)
const MAX_BUDGET_BYTES = 16 * 1024; // 16 KB JSON cap
const MIN_DIM = 256;
const MAX_DIM = 768;
const MAX_PROMPT_LENGTH = 600;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_ISOLATE_COUNTERS = 2000;

type WorkerEnv = Omit<
  Env,
  | "ARS_PER_USD"
  | "ALLOWED_ORIGINS"
  | "MODIFY_RATE_LIMIT_PER_MIN"
  | "MODIFY_RATE_LIMIT_PER_DAY"
  | "BUDGET_RATE_LIMIT_PER_MIN"
  | "BUDGET_RATE_LIMIT_PER_DAY"
> & {
  ARS_PER_USD?: string;
  ALLOWED_ORIGINS?: string;
  MODIFY_RATE_LIMIT_PER_MIN?: string;
  MODIFY_RATE_LIMIT_PER_DAY?: string;
  BUDGET_RATE_LIMIT_PER_MIN?: string;
  BUDGET_RATE_LIMIT_PER_DAY?: string;
};

const isolateCounters = new Map<string, { count: number; expiresAt: number }>();

function readPositiveInt(value: string | undefined, fallback: number, min: number, max: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value.trim(), 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function getAllowedOrigins(env: WorkerEnv): Set<string> {
  const raw = env.ALLOWED_ORIGINS?.trim();
  const list = raw
    ? raw
        .split(",")
        .map((s) => s.trim().replace(/\/+$/, ""))
        .filter(Boolean)
    : DEFAULT_ALLOWED_ORIGINS;
  return new Set(list);
}

function isLocalOrigin(origin: string): boolean {
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

function checkAllowedOrigin(
  request: Request,
  url: URL,
  env: WorkerEnv
): { allowed: boolean; origin: string | null } {
  const rawOrigin = request.headers.get("origin");
  const origin = rawOrigin ? rawOrigin.trim().replace(/\/+$/, "") : null;
  const secFetchSite = request.headers.get("sec-fetch-site")?.toLowerCase() ?? "";
  const allowedSet = getAllowedOrigins(env);
  const requestOrigin = url.origin.replace(/\/+$/, "");

  if (origin) {
    if (origin === requestOrigin || allowedSet.has(origin) || isLocalOrigin(origin)) {
      return { allowed: true, origin };
    }
    return { allowed: false, origin };
  }

  // Modern browsers always send Origin on POST fetch; allow same-origin Sec-Fetch-Site as fallback.
  if (secFetchSite === "same-origin") {
    return { allowed: true, origin: requestOrigin };
  }

  return { allowed: false, origin: null };
}

async function hashClientIp(request: Request): Promise<string> {
  const ip =
    request.headers.get("cf-connecting-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`mn:${ip}`));
  const bytes = new Uint8Array(digest);
  let hex = "";
  for (let i = 0; i < 8; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

async function incrementWindow(
  cacheKeyUrl: string,
  windowSec: number,
  ctx: ExecutionContext
): Promise<number> {
  const now = Date.now();
  const bucket = Math.floor(now / (windowSec * 1000));
  const expiresAt = (bucket + 1) * windowSec * 1000;
  const key = `${cacheKeyUrl}?b=${bucket}`;

  let localCount = 0;
  const existing = isolateCounters.get(key);
  if (existing && existing.expiresAt > now) {
    localCount = existing.count;
  }

  let cacheCount = 0;
  let cache: Cache | null = null;
  const cacheReq = new Request(key, { method: "GET" });
  try {
    cache = caches.default;
    const hit = await cache.match(cacheReq);
    if (hit) {
      const parsed = Number.parseInt(await hit.text(), 10);
      if (Number.isFinite(parsed) && parsed > 0) cacheCount = parsed;
    }
  } catch {
    cache = null;
  }

  const nextCount = Math.max(localCount, cacheCount) + 1;

  if (isolateCounters.size >= MAX_ISOLATE_COUNTERS) {
    for (const [k, v] of isolateCounters) {
      if (v.expiresAt <= now) isolateCounters.delete(k);
    }
    if (isolateCounters.size >= MAX_ISOLATE_COUNTERS) {
      isolateCounters.clear();
    }
  }
  isolateCounters.set(key, { count: nextCount, expiresAt });

  if (cache) {
    const ttl = Math.max(1, Math.ceil((expiresAt - now) / 1000));
    const putPromise = cache
      .put(
        cacheReq,
        new Response(String(nextCount), {
          headers: { "cache-control": `public, max-age=${ttl}` },
        })
      )
      .catch(() => undefined);
    ctx.waitUntil(putPromise);
  }

  return nextCount;
}

async function checkRateLimit(
  request: Request,
  endpoint: "modify" | "budget",
  limits: { perMin: number; perDay: number },
  ctx: ExecutionContext
): Promise<{ ok: true; ipHash: string; headers: Record<string, string> } | { ok: false; response: Response }> {
  const ipHash = await hashClientIp(request);
  const base = `https://rate-limit.modinauta.internal/${endpoint}/${ipHash}`;
  const now = Date.now();

  const [minCount, dayCount] = await Promise.all([
    incrementWindow(`${base}/m`, 60, ctx),
    incrementWindow(`${base}/d`, 86400, ctx),
  ]);

  if (minCount > limits.perMin) {
    const retryAfter = Math.max(5, Math.ceil((60_000 - (now % 60_000)) / 1000));
    console.warn(JSON.stringify({ event: "rate_limited", endpoint, window: "minute", ipHash, count: minCount }));
    return {
      ok: false,
      response: jsonResponse(
        {
          code: "RATE_LIMITED",
          error: `Demasiadas solicitudes seguidas. Esperá ${retryAfter} segundos y volvé a intentar.`,
          retryAfter,
        },
        429,
        {
          "retry-after": String(retryAfter),
          "x-ratelimit-limit": String(limits.perMin),
          "x-ratelimit-remaining": "0",
        }
      ),
    };
  }

  if (dayCount > limits.perDay) {
    const retryAfter = Math.max(60, Math.ceil((86_400_000 - (now % 86_400_000)) / 1000));
    console.warn(JSON.stringify({ event: "rate_limited", endpoint, window: "day", ipHash, count: dayCount }));
    return {
      ok: false,
      response: jsonResponse(
        {
          code: "RATE_LIMITED",
          error: `Alcanzaste el límite diario gratuito (${limits.perDay} usos por día) para cuidar la cuota compartida. Volvé mañana.`,
          retryAfter,
        },
        429,
        {
          "retry-after": String(retryAfter),
          "x-ratelimit-limit": String(limits.perDay),
          "x-ratelimit-remaining": "0",
        }
      ),
    };
  }

  return {
    ok: true,
    ipHash,
    headers: {
      "x-ratelimit-limit": String(limits.perMin),
      "x-ratelimit-remaining": String(Math.max(0, limits.perMin - minCount)),
    },
  };
}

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
      "x-content-type-options": "nosniff",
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

async function handleModify(request: Request, env: WorkerEnv): Promise<Response> {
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

async function handleBudget(request: Request, env: WorkerEnv): Promise<Response> {
  const startedAt = Date.now();
  const arsPerUsd = readPositiveInt(env.ARS_PER_USD, DEFAULT_ARS_PER_USD, 100, 100_000);
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BUDGET_BYTES) {
      return jsonResponse({ code: "PAYLOAD_TOO_LARGE", error: "Solicitud demasiado grande." }, 413);
    }
  }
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
    `1) Argentina in Argentine Pesos (ARS), based on typical 2026 Mercado Libre Argentina retail prices (exchange reference: ${arsPerUsd} ARS = 1 USD).`,
    "2) International/US in US Dollars (USD), based on typical 2026 Amazon.com retail prices.",
    "CRITICAL PRICING RULES:",
    "- Use FULL integers with ALL zeros (example: 950000 for 950 thousand ARS, NEVER 950). Round ARS to the nearest 1000 and USD to whole integers.",
    `- Keep ARS consistent with 2026 Argentine prices (roughly 0.9x to 1.4x of USD * ${arsPerUsd} for goods).`,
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

    if (usdMin === 0 && arsMin > 0) usdMin = Math.max(1, Math.round(arsMin / arsPerUsd));
    if (usdMax === 0 && arsMax > 0) usdMax = Math.max(usdMin, Math.round(arsMax / arsPerUsd));
    // Guard against outdated/pre-inflation ARS figures from the LLM
    if (usdMin > 0 && (arsMin === 0 || arsMin < usdMin * arsPerUsd * 0.75)) {
      arsMin = Math.max(1000, Math.round((usdMin * arsPerUsd) / 1000) * 1000);
    }
    if (usdMax > 0 && (arsMax === 0 || arsMax < usdMax * arsPerUsd * 0.75)) {
      arsMax = Math.max(arsMin, Math.round((usdMax * arsPerUsd) / 1000) * 1000);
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
      exchangeRef: arsPerUsd,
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
  async fetch(request: Request, env: WorkerEnv, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const modifyPerMin = readPositiveInt(env.MODIFY_RATE_LIMIT_PER_MIN, DEFAULT_MODIFY_PER_MIN, 1, 120);
    const modifyPerDay = readPositiveInt(env.MODIFY_RATE_LIMIT_PER_DAY, DEFAULT_MODIFY_PER_DAY, 1, 5000);
    const budgetPerMin = readPositiveInt(env.BUDGET_RATE_LIMIT_PER_MIN, DEFAULT_BUDGET_PER_MIN, 1, 120);
    const budgetPerDay = readPositiveInt(env.BUDGET_RATE_LIMIT_PER_DAY, DEFAULT_BUDGET_PER_DAY, 1, 5000);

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
          modifyPerMin,
          modifyPerDay,
          budgetPerMin,
          budgetPerDay,
        },
      });
    }

    if (url.pathname === "/api/modify" || url.pathname === "/api/budget") {
      const originCheck = checkAllowedOrigin(request, url, env);
      const corsHeaders: Record<string, string> =
        originCheck.allowed && originCheck.origin
          ? {
              "access-control-allow-origin": originCheck.origin,
              "access-control-allow-methods": "POST, OPTIONS",
              "access-control-allow-headers": "content-type",
              vary: "Origin",
            }
          : {};

      if (request.method === "OPTIONS") {
        if (!originCheck.allowed) {
          return new Response(null, { status: 403 });
        }
        return new Response(null, { status: 204, headers: corsHeaders });
      }

      if (request.method !== "POST") {
        return jsonResponse({ code: "METHOD_NOT_ALLOWED", error: "Método no permitido." }, 405, {
          allow: "POST, OPTIONS",
          ...corsHeaders,
        });
      }

      if (!originCheck.allowed) {
        const ipHash = await hashClientIp(request);
        console.warn(
          JSON.stringify({
            event: "origin_blocked",
            path: url.pathname,
            origin: originCheck.origin,
            ipHash,
          })
        );
        return jsonResponse(
          { code: "FORBIDDEN_ORIGIN", error: "Origen no autorizado para usar esta API." },
          403
        );
      }

      const endpoint = url.pathname === "/api/modify" ? "modify" : "budget";
      const rate = await checkRateLimit(
        request,
        endpoint,
        endpoint === "modify"
          ? { perMin: modifyPerMin, perDay: modifyPerDay }
          : { perMin: budgetPerMin, perDay: budgetPerDay },
        ctx
      );
      if (!rate.ok) {
        return rate.response;
      }

      const res =
        endpoint === "modify" ? await handleModify(request, env) : await handleBudget(request, env);
      const merged = new Headers(res.headers);
      for (const [k, v] of Object.entries({ ...corsHeaders, ...rate.headers })) {
        merged.set(k, v);
      }
      return new Response(res.body, { status: res.status, headers: merged });
    }

    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<WorkerEnv>;
