import { WEB_DESIGN_LANGUAGES, createFallbackBrief, createDesignTokens, normalizeBrief } from "../WebsitesBuilderModel.ts";
import type { WebsitesBuilderKind, WebDesignLanguage } from "../WebsitesBuilderModel.ts";

export function validateBriefRequest(body: unknown) {
  if (!body || typeof body !== "object") throw new Error("Solicitud inválida.");
  const { prompt, kind, preferredDesignLanguage } = body as Record<string, unknown>;
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 6000) throw new Error("Prompt requerido (máximo 6000 caracteres).");
  const safeKind: WebsitesBuilderKind = kind === "landing" ? "landing" : "web";
  const language = WEB_DESIGN_LANGUAGES.includes(preferredDesignLanguage as WebDesignLanguage) ? preferredDesignLanguage as WebDesignLanguage : "Soft Precision";
  return { prompt: prompt.trim(), kind: safeKind, language };
}

export function sanitizeBriefResponse(value: unknown, request: ReturnType<typeof validateBriefRequest>) {
  if (!value || typeof value !== "object") throw new Error("Respuesta inválida.");
  const response = value as Record<string, unknown>;
  if (!response.brief || typeof response.brief !== "object" || Array.isArray(response.brief)) throw new Error("Brief inválido.");
  const fallback = createFallbackBrief(request.prompt, request.kind, request.language);
  const brief = { ...normalizeBrief(response.brief, fallback), kind: request.kind, proof: "Por definir" };
  const tokens = createDesignTokens(brief.designLanguage);
  const candidate = response.tokens;
  if (candidate && typeof candidate === "object") {
    for (const key of ["background", "surface", "foreground", "muted", "accent", "accentForeground", "border"] as const) {
      const color = (candidate as Record<string, unknown>)[key];
      if (typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color)) tokens[key] = color;
    }
  }
  return { authority: "proposal-only", brief, tokens };
}

// Local development guard: not a billing ledger; count resets with the server.
export function createRequestBudget(max: number) {
  if (!Number.isSafeInteger(max) || max < 1 || max > 1000) throw new Error("Presupuesto inválido.");
  let used = 0;
  let active = false;
  return {
    acquire() {
      if (active || used >= max) return false;
      active = true;
      used++;
      return true;
    },
    release() { active = false; },
    remaining() { return max - used; },
  };
}
