import { useQuery } from "@tanstack/react-query";
import { Clock } from "lucide-react";
import { api } from "../lib/api.js";
import { Badge, Card, ErrorState, PageHeader, Skeleton, StatCard } from "../components/ui.jsx";

export default function Fairness() {
  const a = useQuery({ queryKey: ["/api/fairness"], queryFn: () => api("/api/fairness") });
  const l = a.data;

  return (
    <div>
      <PageHeader
        eyebrow="Oversight / Equity"
        title="Fairness audit"
        description="Offline evaluation of approval outcomes across monitored demographic groups."
        action={
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock size={14} /> Last run: today, 04:10
          </div>
        }
      />
      {a.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : a.isError ? (
        <ErrorState retry={() => a.refetch()} />
      ) : !l ? (
        <Card className="p-8 text-xs text-muted-foreground">The next offline audit will populate this view.</Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="Overall approval rate" value={`${l.overallApprovalRate}%`} detail="Across evaluated applications" />
            <StatCard
              label="Adverse impact ratio"
              value={String(l.adverseImpactRatio)}
              detail="Lowest vs highest group"
              tone={l.adverseImpactRatio >= 0.8 ? "good" : "warn"}
            />
            <StatCard label="Report status" value={l.status} detail="0.80 ratio threshold" tone={l.status === "PASS" ? "good" : "warn"} />
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,.8fr)]">
            <Card className="p-5 md:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold">Group outcomes</h2>
                  <p className="mt-1 text-xs text-muted-foreground">Approval rate by evaluated group</p>
                </div>
                <Badge tone="teal">Age band only</Badge>
              </div>
              <div className="space-y-4">
                {(l.groups || []).map((g) => (
                  <div key={g.label}>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-semibold">{g.label}</span>
                      <span className="mono">{g.approvalRate}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${g.approvalRate}%` }} />
                    </div>
                    <div className="mt-1.5 text-[10px] text-muted-foreground">{g.sampleSize} applications evaluated</div>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-5">
              <h2 className="text-sm font-bold">Methodology</h2>
              <p className="mt-1 text-xs text-muted-foreground">How to read this report</p>
              <p className="mt-4 text-xs leading-6 text-muted-foreground">
                RiskLens evaluates outcome parity without using protected attributes as model features. The adverse impact
                ratio compares the lowest group approval rate with the highest.
              </p>
              <div className="mt-5 space-y-3 border-t border-card-border pt-4 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Minimum sample</span>
                  <span className="font-bold">8</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Review threshold</span>
                  <span className="font-bold">0.80 ratio</span>
                </div>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
