import express from "express";
import { GoogleGenAI } from "@google/genai";
import path from "node:path";
import { existsSync } from "node:fs";
import { validateBriefRequest, sanitizeBriefResponse, createRequestBudget } from "./src/server/BriefPolicy.ts";
const port = Number(process.env.PORT || "3014");
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT inválido.");
const enableAI = process.env.ORIGINX_ENABLE_AI === "1" && !!process.env.GEMINI_API_KEY && !!process.env.GEMINI_MODEL;
const budget = createRequestBudget(Number(process.env.ORIGINX_AI_MAX_REQUESTS || "10"));
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
app.get("/api/health/live", (_req, res) => { res.json({ status: "alive", aiEnabled: enableAI, remaining: budget.remaining() }); });
app.post("/api/websites-builder/brief", async (req, res) => {
  // No cross-origin use or public billing: this process is localhost only.
  const origin = req.get("origin");
  if (origin && !["http://localhost:" + port, "http://127.0.0.1:" + port].includes(origin)) {
    res.status(403).json({ error: "Origen no permitido." }); return;
  }
  let request;
  try { request = validateBriefRequest(req.body); }
  catch { res.status(400).json({ error: "Prompt inválido." }); return; }
  if (!enableAI) { res.status(503).json({ error: "IA desactivada.", fallbackAllowed: true }); return; }
  if (!budget.acquire()) { res.status(429).json({ error: "Límite local alcanzado.", fallbackAllowed: true }); return; }
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL!,
      contents: JSON.stringify(request),
      config: {
        systemInstruction: "You are OriginX Web Operator. Proposal only. Return JSON with brief: kind, projectName, audience, offer, goal, tone, designLanguage, headline, subheadline, primaryCta, proof (always Por definir), and tokens (7 hex colors). No HTML, code, invented metrics, action, deployment or file mutation.",
        responseMimeType: "application/json",
        maxOutputTokens: 2000,
      },
    });
    const result = sanitizeBriefResponse(JSON.parse(response.text || ""), request);
    res.json(result);
  } catch { res.status(502).json({ error: "No se pudo generar una propuesta de IA.", fallbackAllowed: true }); }
  finally { budget.release(); }
});
app.use("/api", (_req, res) => { res.status(404).json({ error: "api_not_found" }); });
if (process.env.NODE_ENV === "production") {
  const dist = path.resolve("dist");
  if (!existsSync(path.join(dist, "index.html"))) throw new Error("Ejecutá npm run build primero.");
  app.use(express.static(dist));
  app.get("/", (_req, res) => { res.sendFile(path.join(dist, "index.html")); });
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({ server: { middlewareMode: true }, appType: "spa" });
  app.use(vite.middlewares);
}
app.listen(port, "127.0.0.1", () => console.log("OriginX Web Builder: http://127.0.0.1:" + port));
