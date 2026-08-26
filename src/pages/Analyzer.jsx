import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useSearch } from "wouter";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { api } from "../lib/api.js";
import { bandTone, initials, money, pct } from "../lib/format.js";
import { Badge, Card, EmptyState, ErrorState, PageHeader, Skeleton, Toast } from "../components/ui.jsx";

function Guard({ label, value, good, action }) {
  return (
    <div className="flex items-center gap-3 border-b border-card-border py-3 last:border-b-0">
      <div
        className={`grid size-6 place-items-center rounded-full ${
          good ? "bg-[hsl(158_35%_91%)] text-[hsl(161_42%_28%)]" : "bg-[hsl(38_72%_91%)] text-[hsl(31_69%_32%)]"
        }`}
      >
        <CheckCircle2 size={12} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-semibold">{label}</div>
        <div className="mt-0.5 truncate text-[10px] text-muted-foreground">{value}</div>
      </div>
      {action}
    </div>
  );
}

function Factors({ title, factors, positive }) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-xs font-bold">
        <span className={`size-1.5 rounded-full ${positive ? "bg-[hsl(158_43%_43%)]" : "bg-[hsl(var(--chart-2))]"}`} />
        {title}
      </div>
      <div className="space-y-2">
        {factors.map((o) => (
          <div key={`${o.feature}-${o.source}`} className="rounded-md bg-muted/55 p-3">
            <div className="flex justify-between gap-2">
              <span className="text-xs font-semibold">{o.feature}</span>
              <span className={`mono text-[10px] font-bold ${positive ? "text-[hsl(161_42%_28%)]" : "text-[hsl(31_69%_32%)]"}`}>
                {o.contribution > 0 ? "+" : ""}
                {o.contribution}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-[9px] uppercase tracking-wider text-muted-foreground">
              <span>{o.value}</span>
              <span>·</span>
              <span>{o.consented ? "consented" : "restricted"}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Analyzer() {
  const search = useSearch();
  const id = useMemo(() => new URLSearchParams(search).get("id"), [search]);
  const qc = useQueryClient();
  const [toast, setToast] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [reason, setReason] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);

  const appQ = useQuery({
    queryKey: ["/api/applications", id],
    queryFn: () => api(`/api/applications/${id}`),
    enabled: !!id,
  });
  const d = analysis?.application || appQ.data;
  const z = analysis;

  const run = useMutation({
    mutationFn: () => api(`/api/applications/${id}/analyze`, { method: "POST", body: {} }),
    onSuccess: (L) => {
      setAnalysis(L);
      setToast("Analysis refreshed");
      qc.invalidateQueries({ queryKey: ["/api/applications"] });
    },
    onError: () => setToast("Analysis could not be completed"),
  });

  const consent = useMutation({
    mutationFn: (data) => api("/api/consent", { method: "POST", body: data }),
    onSuccess: () => {
      setToast("Consent preference updated");
      qc.invalidateQueries({ queryKey: ["/api/applications", id] });
      qc.invalidateQueries({ queryKey: ["/api/applications"] });
    },
  });

  const decide = useMutation({
    mutationFn: (data) => api("/api/underwriter/decision", { method: "POST", body: data }),
    onSuccess: async () => {
      setReviewOpen(false);
      setReason("");
      setToast("Decision saved to audit");
      setAnalysis(null);
      await qc.invalidateQueries({ queryKey: ["/api/applications", id] });
      qc.invalidateQueries({ queryKey: ["/api/applications"] });
    },
    onError: () => setToast("Decision could not be saved"),
  });

  if (!id) {
    return <EmptyState title="Select an application" message="Choose an application from the command center to begin review." />;
  }
  if (appQ.isLoading && !d) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (appQ.isError && !d) return <ErrorState retry={() => appQ.refetch()} />;
  if (!d) return <EmptyState title="Select an application" message="Choose an application from the command center to begin review." />;

  const consented = String(d.consentStatus).toLowerCase() === "consented";

  return (
    <div>
      <PageHeader
        eyebrow="Underwriting / Review"
        title="Application analysis"
        description="Evidence, model reasoning, and review controls for a single synthetic application."
        action={
          <div className="flex gap-2">
            <Link href="/" className="focus-ring rounded-md border border-border px-3 py-2.5 text-xs font-semibold hover:bg-muted" data-testid="link-back-queue">
              Back to queue
            </Link>
            <button
              onClick={() => run.mutate()}
              disabled={run.isPending}
              className="focus-ring inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60"
              data-testid="button-run-analysis"
            >
              {run.isPending ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {run.isPending ? "Running…" : "Run analysis"}
            </button>
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-card-border bg-card px-5 py-4">
        <div className="grid size-10 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
          {initials(d.applicantName)}
        </div>
        <div>
          <div className="text-sm font-bold">{d.applicantName}</div>
          <div className="mono mt-1 text-[10px] text-muted-foreground">{d.id}</div>
        </div>
        <div className="hidden h-8 w-px bg-border md:block" />
        <Badge tone={bandTone(d.riskBand)}>{d.recommendation}</Badge>
        <div className="text-xs text-muted-foreground">{money(d.requestedAmount)} requested</div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,.65fr)]">
        <div>
          <Card className="p-5 md:p-6">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-sm font-bold">Risk profile</h2>
                <p className="mt-1 text-xs text-muted-foreground">Model output with calibrated confidence</p>
              </div>
              <div className="text-right">
                <div className="mono text-3xl font-bold tracking-[-0.08em] text-primary">{d.riskScore}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">risk score</div>
              </div>
            </div>
            <div className="mb-7 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full ${
                  bandTone(d.riskBand) === "bad"
                    ? "bg-destructive"
                    : bandTone(d.riskBand) === "good"
                      ? "bg-[hsl(158_43%_43%)]"
                      : "bg-[hsl(var(--chart-2))]"
                }`}
                style={{ width: `${Math.min(d.riskScore, 100)}%` }}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["Risk band", d.riskBand],
                ["Confidence", pct(d.confidence)],
                ["Fraud score", d.fraudScore],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{k}</div>
                  <div className="mt-1 text-xs font-semibold">{v}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="mt-6 p-5 md:p-6">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-sm font-bold">Explainability</h2>
                <p className="mt-1 text-xs text-muted-foreground">What moved this decision</p>
              </div>
              <span className="mono text-[10px] text-muted-foreground">{z?.modelVersion || "risklens-v2.1"}</span>
            </div>
            {z?.positiveFactors?.length || z?.negativeFactors?.length ? (
              <div className="grid gap-6 md:grid-cols-2">
                <Factors title="Supports approval" factors={z.positiveFactors} positive />
                <Factors title="Requires attention" factors={z.negativeFactors} />
              </div>
            ) : (
              <div className="rounded-md border border-dashed border-border px-5 py-8 text-center">
                <p className="text-xs font-semibold">Analysis has not been run</p>
                <p className="mt-1 text-xs text-muted-foreground">Run analysis to see the factors behind the recommendation.</p>
              </div>
            )}
            {z?.explanation && (
              <div className="mt-6 border-t border-card-border pt-5">
                <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Plain-language explanation
                </div>
                <p className="text-sm leading-6 text-foreground/80">{z.explanation}</p>
              </div>
            )}
            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {[
                ["Employment", d.employmentType],
                ["Income", money(d.income)],
                ["Tenure", `${d.tenure} months`],
                ["Defaults", d.previousDefaults],
                ["Repayment", d.repaymentHistory ? `${d.repaymentHistory}%` : "n/a"],
                ["Alternative", String(d.alternativeScore)],
                ["Age band", d.ageBand || "Not used"],
                ["Consent", d.consentStatus],
              ].map(([L, K]) => (
                <div key={L}>
                  <div className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{L}</div>
                  <div className="mt-1 text-xs font-semibold">{K}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="text-sm font-bold">Consent & fairness</h2>
            <p className="mt-1 text-xs text-muted-foreground">Data use guardrails</p>
            <div className="mt-4">
              <Guard
                label="Alternative data consent"
                value={d.consentStatus}
                good={consented}
                action={
                  <button
                    onClick={() =>
                      consent.mutate({
                        applicationId: d.id,
                        source: "alternative",
                        consented: !consented,
                      })
                    }
                    disabled={consent.isPending}
                    className="text-[10px] font-bold text-primary"
                    data-testid="button-toggle-consent"
                  >
                    Toggle
                  </button>
                }
              />
              <Guard label="Fairness check" value={d.fairnessStatus} good={String(d.fairnessStatus).toLowerCase().includes("pass")} />
              <Guard label="Protected attributes" value="Excluded from scoring" good />
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-bold">Human review</h2>
            <p className="mt-1 text-xs text-muted-foreground">Your decision is recorded with context</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => decide.mutate({ applicationId: d.id, decision: "Approve", reason: reason || undefined })}
                disabled={decide.isPending}
                className="rounded-md bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"
                data-testid="button-approve-application"
              >
                Approve application
              </button>
              <button
                onClick={() => decide.mutate({ applicationId: d.id, decision: "Decline", reason: reason || undefined })}
                disabled={decide.isPending}
                className="rounded-md border border-destructive px-3 py-2 text-xs font-bold text-destructive"
                data-testid="button-decline-application"
              >
                Decline application
              </button>
              <button
                onClick={() => setReviewOpen(true)}
                className="rounded-md border border-border px-3 py-2 text-xs font-semibold"
                data-testid="button-review-application"
              >
                Review
              </button>
            </div>
            {reviewOpen && (
              <div className="mt-4 border-t border-card-border pt-4">
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Review note</div>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Add context for the next underwriter"
                  className="focus-ring mt-2 min-h-[78px] w-full resize-none rounded-md border border-input bg-background p-3 text-xs outline-none"
                  data-testid="textarea-review-reason"
                />
                <div className="mt-2 flex justify-end gap-2">
                  <button onClick={() => setReviewOpen(false)} className="text-xs" data-testid="button-cancel-review">
                    Cancel
                  </button>
                  <button
                    onClick={() => decide.mutate({ applicationId: d.id, decision: "Review", reason: reason || undefined })}
                    disabled={decide.isPending}
                    className="rounded-md bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"
                    data-testid="button-save-review"
                  >
                    Save review
                  </button>
                </div>
              </div>
            )}
          </Card>

          {z?.checks?.length ? (
            <Card className="p-5">
              <h2 className="mb-3 text-sm font-bold">Checks completed</h2>
              <ul className="space-y-2 text-xs text-muted-foreground">
                {z.checks.map((c) => (
                  <li key={c} className="flex items-center gap-2">
                    <span className="grid size-4 place-items-center rounded-full bg-[hsl(158_35%_91%)] text-[hsl(161_42%_28%)]">✓</span>
                    {c}
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      </div>
      <Toast onClose={() => setToast("")}>{toast}</Toast>
    </div>
  );
}
