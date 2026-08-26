import { createStore } from "./store.js";
import { fairnessReport, fraudAlerts, analyzeApplication } from "./engine.js";

const s = createStore();
const apps = s.listApplications();
if (apps.length !== 7) throw new Error("expected 7 applications");
const a = s.analyze("RL-1048");
if (!a?.positiveFactors) throw new Error("analyze failed");
if (!s.getAudit("RL-1048").length) throw new Error("audit empty");
const ev = s.addEvent("RL-1048", { type: "Payment received", note: "ok" });
if (ev.error) throw new Error(ev.error);
const c = s.updateConsent({ applicationId: "RL-1042", source: "alternative", consented: true });
if (c.error) throw new Error(c.error);
const d = s.saveDecision({ applicationId: "RL-1048", decision: "Approve", reason: "Looks good" });
if (d.error) throw new Error(d.error);
if (!fairnessReport(apps).groups.length) throw new Error("fairness empty");
if (!fraudAlerts(apps).length) throw new Error("fraud empty");
analyzeApplication(s.getApplication("RL-1046"));
console.log("module checks passed");
