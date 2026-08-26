import { randomUUID } from "node:crypto";
import { analyzeApplication, MODEL_VERSION } from "./engine.js";

const now = () => new Date().toISOString();

function seedApps() {
  return [
    {
      id: "RL-1048",
      applicantName: "Maya Shah",
      requestedAmount: 18500,
      bureauScore: 742,
      riskScore: 18,
      riskBand: "LOW",
      recommendation: "APPROVE",
      confidence: 94,
      fraudScore: 6,
      consentStatus: "CONSENTED",
      fairnessStatus: "PASS",
      employmentType: "Full-time",
      income: 98000,
      tenure: 48,
      previousDefaults: 0,
      repaymentHistory: 96,
      alternativeScore: 88,
      updatedAt: now(),
      ageBand: "25–34",
      flags: [],
    },
    {
      id: "RL-1047",
      applicantName: "Arjun Mehta",
      requestedAmount: 32000,
      bureauScore: 668,
      riskScore: 46,
      riskBand: "MEDIUM",
      recommendation: "REVIEW",
      confidence: 79,
      fraudScore: 11,
      consentStatus: "CONSENTED",
      fairnessStatus: "PASS",
      employmentType: "Full-time",
      income: 76000,
      tenure: 36,
      previousDefaults: 1,
      repaymentHistory: 84,
      alternativeScore: 72,
      updatedAt: now(),
      ageBand: "35–44",
      flags: ["Existing obligations elevated"],
    },
    {
      id: "RL-1046",
      applicantName: "Jordan Lee",
      requestedAmount: 52000,
      bureauScore: 598,
      riskScore: 72,
      riskBand: "HIGH",
      recommendation: "REVIEW",
      confidence: 86,
      fraudScore: 19,
      consentStatus: "CONSENTED",
      fairnessStatus: "PASS",
      employmentType: "Contract",
      income: 64000,
      tenure: 60,
      previousDefaults: 2,
      repaymentHistory: 68,
      alternativeScore: 44,
      updatedAt: now(),
      ageBand: "25–34",
      flags: ["Recent missed payments", "High obligations"],
    },
    {
      id: "RL-1045",
      applicantName: "Nikhil Rao",
      requestedAmount: 24000,
      bureauScore: 711,
      riskScore: 64,
      riskBand: "HIGH",
      recommendation: "REVIEW",
      confidence: 83,
      fraudScore: 81,
      consentStatus: "CONSENTED",
      fairnessStatus: "PASS",
      employmentType: "Full-time",
      income: 89000,
      tenure: 48,
      previousDefaults: 0,
      repaymentHistory: 92,
      alternativeScore: 80,
      updatedAt: now(),
      ageBand: "45–54",
      flags: ["Unusual application velocity", "Device mismatch", "Duplicate signal"],
    },
    {
      id: "RL-1044",
      applicantName: "Priya Iyer",
      requestedAmount: 14500,
      bureauScore: 616,
      riskScore: 31,
      riskBand: "MEDIUM",
      recommendation: "REVIEW",
      confidence: 71,
      fraudScore: 8,
      consentStatus: "CONSENTED",
      fairnessStatus: "PASS",
      employmentType: "Full-time",
      income: 72000,
      tenure: 36,
      previousDefaults: 0,
      repaymentHistory: 91,
      alternativeScore: 94,
      updatedAt: now(),
      ageBand: "25–34",
      flags: ["Bureau score below portfolio median"],
    },
    {
      id: "RL-1043",
      applicantName: "Sam Wilson",
      requestedAmount: 18000,
      bureauScore: 764,
      riskScore: 57,
      riskBand: "MEDIUM",
      recommendation: "REVIEW",
      confidence: 68,
      fraudScore: 77,
      consentStatus: "CONSENTED",
      fairnessStatus: "PASS",
      employmentType: "Full-time",
      income: 105000,
      tenure: 48,
      previousDefaults: 0,
      repaymentHistory: 95,
      alternativeScore: 86,
      updatedAt: now(),
      ageBand: "35–44",
      flags: ["Suspicious behavior pattern"],
    },
    {
      id: "RL-1042",
      applicantName: "Elena Garcia",
      requestedAmount: 9000,
      bureauScore: 0,
      riskScore: 49,
      riskBand: "MEDIUM",
      recommendation: "REVIEW",
      confidence: 42,
      fraudScore: 4,
      consentStatus: "NOT_CONSENTED",
      fairnessStatus: "PASS",
      employmentType: "Part-time",
      income: 42000,
      tenure: 24,
      previousDefaults: 0,
      repaymentHistory: 0,
      alternativeScore: 0,
      updatedAt: now(),
      ageBand: "18–24",
      flags: ["Alternative data unavailable"],
    },
  ];
}

function initialHistory(app) {
  const s = app.riskScore;
  return [
    { date: "May 06", score: clampScore(s + 8), label: "Application" },
    { date: "Jun 02", score: clampScore(s + 4), label: "Verification" },
    { date: "Jul 12", score: s, label: "Current" },
  ];
}

function clampScore(n) {
  return Math.max(0, Math.min(100, n));
}

function initialAudit(app) {
  return [
    {
      decisionId: randomUUID(),
      applicationId: app.id,
      timestamp: app.updatedAt,
      decision: "AI_RECOMMENDATION",
      modelVersion: MODEL_VERSION,
      explanation: `${app.riskBand} risk recommendation generated from transparent feature contributions.`,
      humanReviewStatus: "PENDING",
      confidence: app.confidence,
    },
  ];
}

export function createStore() {
  const applications = seedApps();
  const history = Object.fromEntries(applications.map((a) => [a.id, initialHistory(a)]));
  const events = Object.fromEntries(applications.map((a) => [a.id, []]));
  const audits = Object.fromEntries(applications.map((a) => [a.id, initialAudit(a)]));

  return {
    listApplications() {
      return [...applications].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    },
    getApplication(id) {
      return applications.find((a) => a.id === id) || null;
    },
    analyze(id) {
      const app = this.getApplication(id);
      if (!app) return null;
      const result = analyzeApplication(app);
      Object.assign(app, result.application);
      audits[id] = audits[id] || [];
      audits[id].unshift({
        decisionId: randomUUID(),
        applicationId: id,
        timestamp: now(),
        decision: "AI_RECOMMENDATION",
        modelVersion: MODEL_VERSION,
        explanation: `${app.riskBand} risk recommendation generated from transparent feature contributions.`,
        humanReviewStatus: "PENDING",
        confidence: app.confidence,
      });
      return result;
    },
    getHistory(id) {
      return history[id] || [];
    },
    addEvent(id, { type, note }) {
      if (!type) return { error: "Invalid event" };
      const app = this.getApplication(id);
      if (!app) return { error: "Not found" };
      const item = {
        id: randomUUID(),
        type,
        note: note || "",
        timestamp: now(),
      };
      events[id] = events[id] || [];
      events[id].unshift(item);
      const delta =
        type === "Payment received" ? -3 : type === "Income change" ? 2 : type === "Credit inquiry" ? 4 : 1;
      app.riskScore = clampScore(app.riskScore + delta);
      if (app.riskScore < 30) app.riskBand = "LOW";
      else if (app.riskScore >= 62) app.riskBand = "HIGH";
      else app.riskBand = "MEDIUM";
      app.updatedAt = now();
      const label = new Date().toLocaleString("en-US", { month: "short", day: "2-digit" });
      history[id] = history[id] || [];
      history[id].push({ date: label, score: app.riskScore, label: type });
      return { event: item, application: app, history: history[id], events: events[id] };
    },
    getEvents(id) {
      return events[id] || [];
    },
    getAudit(id) {
      return audits[id] || [];
    },
    updateConsent({ applicationId, source, consented }) {
      if (!applicationId || typeof consented !== "boolean") return { error: "Invalid consent" };
      const app = this.getApplication(applicationId);
      if (!app) return { error: "Not found" };
      app.consentStatus = consented ? "CONSENTED" : "NOT_CONSENTED";
      app.updatedAt = now();
      if (!consented) {
        app.alternativeScore = 0;
        if (!app.flags.includes("Alternative data unavailable")) {
          app.flags = [...app.flags, "Alternative data unavailable"];
        }
      } else {
        app.flags = (app.flags || []).filter((f) => f !== "Alternative data unavailable");
        if (!app.alternativeScore) app.alternativeScore = 70;
      }
      return { application: app, source: source || "alternative" };
    },
    saveDecision({ applicationId, decision, reason }) {
      if (!applicationId || !decision) return { error: "Invalid decision" };
      const app = this.getApplication(applicationId);
      if (!app) return { error: "Not found" };
      const rec = {
        decisionId: randomUUID(),
        applicationId,
        timestamp: now(),
        decision,
        modelVersion: MODEL_VERSION,
        explanation: reason || "Human decision recorded.",
        humanReviewStatus: "COMPLETED",
        confidence: app.confidence,
      };
      audits[applicationId] = audits[applicationId] || [];
      audits[applicationId].unshift(rec);
      app.recommendation = String(decision).toUpperCase().includes("DECLINE")
        ? "DECLINE"
        : String(decision).toUpperCase().includes("APPROVE")
          ? "APPROVE"
          : "REVIEW";
      app.updatedAt = now();
      return rec;
    },
  };
}
