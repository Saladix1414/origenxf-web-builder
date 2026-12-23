import express from "express";
import path from "node:path";
import { existsSync } from "node:fs";
const port = Number(process.env.PORT || "3014");
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT inválido.");
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
app.get("/api/health/live", (_req, res) => { res.json({ status: "alive", engine: "originx-local" }); });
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
app.listen(port, "127.0.0.1", () => console.log("origenxf-web-builder: http://127.0.0.1:" + port));
