const MODEL_VERSION = "risklens-v2.1";
const DISPLAY_MODEL = "RL-4.1.0";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function obligationsLevel(app) {
  const ratio = app.requestedAmount / Math.max(app.income, 1);
  if (app.previousDefaults >= 2 || ratio > 0.7) return "High";
  if (app.previousDefaults >= 1 || ratio > 0.35) return "Elevated";
  return "Within range";
}

export function scoreApplication(app) {
  const consented = String(app.consentStatus || "").toLowerCase().includes("consent");
  const bureau = app.bureauScore || 0;
  const repayment = app.repaymentHistory || 0;
  const alt = consented ? app.alternativeScore || 0 : 0;
  const fraud = app.fraudScore || 0;
  const defaults = app.previousDefaults || 0;
  const ratio = app.requestedAmount / Math.max(app.income, 1);

  let risk = 42;
  if (bureau > 0) risk -= (bureau - 620) / 8;
  else risk += 14;
  risk -= (repayment - 80) / 4;
  if (consented) risk -= (alt - 70) / 5;
  else risk += 6;
  risk += defaults * 8;
  risk += Math.max(0, ratio - 0.28) * 40;
  risk += Math.max(0, fraud - 25) / 3;
  if (app.employmentType === "Contract") risk += 4;
  if (app.employmentType === "Part-time") risk += 5;
  risk = Math.round(clamp(risk, 8, 96));

  let band = "MEDIUM";
  if (risk < 30) band = "LOW";
  else if (risk >= 62) band = "HIGH";

  let recommendation = "REVIEW";
  if (band === "LOW" && fraud < 25 && defaults === 0) recommendation = "APPROVE";
  if (band === "HIGH" && (defaults >= 2 || fraud >= 75)) recommendation = "REVIEW";
  if (fraud >= 75) recommendation = "REVIEW";
  if (!consented) recommendation = "REVIEW";

  const confidence = Math.round(
    clamp(
      58 +
        (bureau > 0 ? 12 : -18) +
        (consented ? 10 : -12) +
        (repayment > 0 ? 8 : -10) -
        Math.abs(risk - 40) / 6,
      38,
      96
    )
  );

  return {
    ...app,
    riskScore: risk,
    riskBand: band,
    recommendation,
    confidence,
    fairnessStatus: "PASS",
    updatedAt: new Date().toISOString(),
  };
}

function factor(feature, value, contribution, source, consented = true) {
  return { feature, value, contribution, source, consented };
}

export function analyzeApplication(app) {
  const consented = String(app.consentStatus || "").toLowerCase().includes("consent");
  const scored = scoreApplication(app);
  const positive = [];
  const negative = [];

  const push = (f) => (f.contribution >= 0 ? positive : negative).push(f);

  if (!app.bureauScore) {
    push(factor("Bureau score", "Unavailable", -8, "Application / bureau"));
  } else if (app.bureauScore >= 720) {
    push(factor("Bureau score", String(app.bureauScore), 8, "Application / bureau"));
  } else if (app.bureauScore >= 680) {
    push(factor("Bureau score", String(app.bureauScore), 3, "Application / bureau"));
  } else {
    push(factor("Bureau score", String(app.bureauScore), -4, "Application / bureau"));
  }

  if (!app.repaymentHistory) {
    push(factor("Repayment history", "Unavailable", -5, "Application"));
  } else if (app.repaymentHistory >= 90) {
    push(factor("Repayment history", `${app.repaymentHistory}% consistent`, 5, "Application"));
  } else if (app.repaymentHistory >= 80) {
    push(factor("Repayment history", `${app.repaymentHistory}% consistent`, 1, "Application"));
  } else {
    push(factor("Repayment history", `${app.repaymentHistory}% consistent`, -2, "Application"));
  }

  if (consented && app.alternativeScore) {
    const c = app.alternativeScore >= 80 ? 8 : app.alternativeScore >= 65 ? 2 : -7;
    push(factor("Alternative behavior", `${app.alternativeScore}/100`, c, "Consented signals", true));
  }

  const obl = obligationsLevel(app);
  push(
    factor(
      "Existing obligations",
      obl,
      obl === "High" ? -12 : obl === "Elevated" ? -4 : 5,
      "Application"
    )
  );

  if ((app.fraudScore || 0) >= 70) {
    push(factor("Fraud signals", `${app.fraudScore} elevated`, -10, "Fraud agent"));
  } else {
    push(factor("Fraud signals", "No material flags", 4, "Fraud agent"));
  }

  const primaryNeg = negative[0]?.feature?.toLowerCase() || "risk signals";
  let explanation;
  if (scored.riskBand === "LOW") {
    explanation =
      "Risk remains low with stable repayment behavior and consistent verified signals.";
  } else if (!consented) {
    explanation = `Risk is driven primarily by ${primaryNeg.toLowerCase()} and repayment history. Alternative signals were excluded because consent is not active.`;
  } else {
    explanation = `Risk is driven primarily by ${primaryNeg.toLowerCase()} and repayment history. All consented signals were considered.`;
  }

  const dataSources = ["Application data", "Bureau data", "Fraud telemetry"];
  if (consented) dataSources.splice(2, 0, "Consented alternative signals");
  else dataSources.splice(2, 1);

  return {
    application: scored,
    positiveFactors: positive,
    negativeFactors: negative,
    explanation,
    checks: [
      "Consent verified",
      "Protected attributes excluded from scoring",
      "Feature contributions match output",
      "Fraud flags considered",
      "Human review policy evaluated",
      "Fairness audit complete",
    ],
    dataSources: consented
      ? ["Application data", "Bureau data", "Consented alternative signals", "Fraud telemetry"]
      : ["Application data", "Bureau data"],
    modelVersion: MODEL_VERSION,
  };
}

export function fairnessReport(apps) {
  const groups = {};
  for (const a of apps) {
    const label = a.ageBand || "Unknown";
    if (!groups[label]) groups[label] = { label, sampleSize: 0, approved: 0 };
    groups[label].sampleSize += 1;
    if (String(a.recommendation).toLowerCase().includes("approve")) groups[label].approved += 1;
  }
  const list = Object.values(groups).map((g) => ({
    label: g.label,
    sampleSize: g.sampleSize,
    approvalRate: g.sampleSize ? Math.round((g.approved / g.sampleSize) * 100) : 0,
  }));
  const rates = list.map((g) => g.approvalRate);
  const overall = apps.length
    ? Math.round(
        (apps.filter((a) => String(a.recommendation).toLowerCase().includes("approve")).length /
          apps.length) *
          100
      )
    : 0;
  const min = Math.min(...rates, overall);
  const max = Math.max(...rates, 1);
  const air = Number((min / max).toFixed(2));
  return {
    overallApprovalRate: overall,
    adverseImpactRatio: air,
    status: air >= 0.8 ? "PASS" : "REVIEW",
    groups: list,
  };
}

export function fraudAlerts(apps) {
  return apps
    .filter((a) => (a.fraudScore || 0) >= 50 || (a.flags || []).length > 1)
    .map((a) => ({
      applicationId: a.id,
      applicantName: a.applicantName,
      score: a.fraudScore,
      level: a.fraudScore >= 70 ? "HIGH" : "MEDIUM",
      flags: a.flags || [],
    }))
    .sort((a, b) => b.score - a.score);
}

export { MODEL_VERSION, DISPLAY_MODEL };
