import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeApplication } from "./engine.js";
import { createStore } from "./store.js";

test("a withdrawn consent stops the alternative data and any automatic approval", () => {
  const store = createStore();
  store.updateConsent({ applicationId: "RL-1048", consented: false });
  const { application, dataSources, explanation } = store.analyze("RL-1048");
  assert.equal(application.recommendation, "REVIEW");
  assert.ok(!dataSources.includes("Consented alternative signals"));
  assert.match(explanation, /excluded because consent is not active|Risk remains low/);
});

test("alternative data cannot change the score without consent", () => {
  const app = { ...createStore().getApplication("RL-1048"), consentStatus: "NOT_CONSENTED" };
  const score = (alternativeScore) => analyzeApplication({ ...app, alternativeScore }).application.riskScore;
  assert.equal(score(100), score(0));
});

test("an active consent still uses the alternative data", () => {
  const app = createStore().getApplication("RL-1048");
  assert.ok(analyzeApplication(app).dataSources.includes("Consented alternative signals"));
});
