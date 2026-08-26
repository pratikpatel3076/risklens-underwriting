import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStore } from "./store.js";
import { fairnessReport, fraudAlerts } from "./engine.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const store = createStore();
const PORT = Number(process.env.PORT || 5000);
const isProd = process.env.NODE_ENV === "production";

app.use(cors());
app.use(express.json());

app.get("/api/applications", (_req, res) => {
  res.json(store.listApplications());
});

app.get("/api/applications/:id", (req, res) => {
  const row = store.getApplication(req.params.id);
  if (!row) return res.status(404).json({ error: "Not found" });
  res.json(row);
});

app.post("/api/applications/:id/analyze", (req, res) => {
  const result = store.analyze(req.params.id);
  if (!result) return res.status(404).json({ error: "Not found" });
  res.json(result);
});

app.get("/api/applications/:id/risk-history", (req, res) => {
  if (!store.getApplication(req.params.id)) return res.status(404).json({ error: "Not found" });
  res.json(store.getHistory(req.params.id));
});

app.get("/api/applications/:id/events", (req, res) => {
  if (!store.getApplication(req.params.id)) return res.status(404).json({ error: "Not found" });
  res.json(store.getEvents(req.params.id));
});

app.post("/api/applications/:id/events", (req, res) => {
  const result = store.addEvent(req.params.id, req.body || {});
  if (result.error) return res.status(400).json(result);
  res.json(result);
});

app.get("/api/applications/:id/audit", (req, res) => {
  if (!store.getApplication(req.params.id)) return res.status(404).json({ error: "Not found" });
  res.json(store.getAudit(req.params.id));
});

app.get("/api/fairness", (_req, res) => {
  res.json(fairnessReport(store.listApplications()));
});

app.get("/api/fraud", (_req, res) => {
  res.json(fraudAlerts(store.listApplications()));
});

app.post("/api/consent", (req, res) => {
  const result = store.updateConsent(req.body || {});
  if (result.error) return res.status(400).json(result);
  res.json(result);
});

app.post("/api/underwriter/decision", (req, res) => {
  const result = store.saveDecision(req.body || {});
  if (result.error) return res.status(400).json(result);
  res.json(result);
});

if (isProd) {
  const dist = path.resolve(__dirname, "../dist");
  app.use(express.static(dist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(dist, "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`RiskLens API on http://localhost:${PORT}`);
});
