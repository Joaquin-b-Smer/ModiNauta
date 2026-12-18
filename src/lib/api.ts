export interface ModifySuccess {
  image: string;
  width: number;
  height: number;
  durationMs: number;
  model: string;
}

export interface ModifyFailure {
  code: string;
  error: string;
  status: number;
}

export type ModifyResult =
  | { ok: true; data: ModifySuccess }
  | { ok: false; error: ModifyFailure };

export async function requestModification(params: {
  imageBlob: Blob;
  width: number;
  height: number;
  prompt: string;
  presetId?: string;
  presetPrompt?: string;
  signal?: AbortSignal;
}): Promise<ModifyResult> {
  const form = new FormData();
  form.append("image", params.imageBlob, "space.jpg");
  form.append("width", String(params.width));
  form.append("height", String(params.height));
  form.append("prompt", params.prompt);
  if (params.presetId) form.append("presetId", params.presetId);
  if (params.presetPrompt) form.append("presetPrompt", params.presetPrompt);

  let response: Response;
  try {
    response = await fetch("/api/modify", {
      method: "POST",
      body: form,
      signal: params.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return {
        ok: false,
        error: { code: "ABORTED", error: "Solicitud cancelada.", status: 0 },
      };
    }
    return {
      ok: false,
      error: { code: "NETWORK_ERROR", error: "", status: 0 },
    };
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = (await response.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON response
  }

  if (!response.ok) {
    return {
      ok: false,
      error: {
        code: typeof payload.code === "string" ? payload.code : "HTTP_ERROR",
        error: typeof payload.error === "string" ? payload.error : `Error ${response.status}`,
        status: response.status,
      },
    };
  }

  return {
    ok: true,
    data: {
      image: String(payload.image ?? ""),
      width: Number(payload.width ?? params.width),
      height: Number(payload.height ?? params.height),
      durationMs: Number(payload.durationMs ?? 0),
      model: String(payload.model ?? "FLUX.2 [klein] 4B"),
    },
  };
}

export interface BudgetEstimate {
  summary: string;
  note: string;
  arsMin: number;
  arsMax: number;
  usdMin: number;
  usdMax: number;
  exchangeRef: number;
  durationMs: number;
  model: string;
  isExample?: boolean;
}

export type BudgetResult =
  | { ok: true; data: BudgetEstimate }
  | { ok: false; error: ModifyFailure };

export async function requestBudget(params: {
  presetTitle?: string;
  description: string;
  lang: "es" | "en";
  signal?: AbortSignal;
}): Promise<BudgetResult> {
  let response: Response;
  try {
    response = await fetch("/api/budget", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        presetTitle: params.presetTitle ?? "",
        description: params.description,
        lang: params.lang,
      }),
      signal: params.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return {
        ok: false,
        error: { code: "ABORTED", error: "Solicitud cancelada.", status: 0 },
      };
    }
    return {
      ok: false,
      error: { code: "NETWORK_ERROR", error: "", status: 0 },
    };
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = (await response.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON response
  }

  if (!response.ok) {
    return {
      ok: false,
      error: {
        code: typeof payload.code === "string" ? payload.code : "HTTP_ERROR",
        error: typeof payload.error === "string" ? payload.error : `Error ${response.status}`,
        status: response.status,
      },
    };
  }

  return {
    ok: true,
    data: {
      summary: String(payload.summary ?? ""),
      note: String(payload.note ?? ""),
      arsMin: Number(payload.arsMin ?? 0),
      arsMax: Number(payload.arsMax ?? 0),
      usdMin: Number(payload.usdMin ?? 0),
      usdMax: Number(payload.usdMax ?? 0),
      exchangeRef: Number(payload.exchangeRef ?? 1650),
      durationMs: Number(payload.durationMs ?? 0),
      model: String(payload.model ?? "Llama 3.3 70B"),
    },
  };
}
