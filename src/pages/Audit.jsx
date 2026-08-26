import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { ClipboardList } from "lucide-react";
import { api } from "../lib/api.js";
import { Badge, Card, EmptyState, ErrorState, PageHeader } from "../components/ui.jsx";
import { pct } from "../lib/format.js";

export default function Audit() {
  const apps = useQuery({ queryKey: ["/api/applications"], queryFn: () => api("/api/applications") });
  const search = useSearch();
  const [, setLocation] = useLocation();
  const fromUrl = useMemo(() => new URLSearchParams(search).get("id"), [search]);
  const selected = fromUrl || apps.data?.[0]?.id || "";
  const audit = useQuery({
    queryKey: ["/api/applications", selected, "audit"],
    queryFn: () => api(`/api/applications/${selected}/audit`),
    enabled: !!selected,
  });
  const rows = audit.data ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Oversight / Traceability"
        title="Audit timeline"
        description="A durable record of model outcomes and human decisions."
        action={
          <div className="flex items-center gap-2">
            <select
              value={selected}
              onChange={(e) => setLocation(`/audit?id=${e.target.value}`)}
              className="focus-ring h-9 max-w-[170px] rounded-md border border-input bg-background px-2 text-xs outline-none"
              data-testid="select-audit-application"
            >
              {(apps.data ?? []).map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id}
                </option>
              ))}
            </select>
            <button
              onClick={() => audit.refetch()}
              className="focus-ring rounded-md border border-border px-3 py-2.5 text-xs font-semibold hover:bg-muted"
              data-testid="button-refresh-audit"
            >
              Refresh
            </button>
          </div>
        }
      />
      {audit.isLoading ? (
        <Card className="h-40 animate-pulse bg-muted" />
      ) : audit.isError ? (
        <ErrorState retry={() => audit.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState title="No decisions yet" message="Saved decisions will appear here with model context and review status." />
      ) : (
        <Card className="overflow-hidden">
          {rows.map((a) => (
            <div key={a.decisionId} className="flex gap-4 px-5 py-5 md:px-7">
              <div className="relative flex w-7 shrink-0 justify-center">
                <div className="z-10 grid size-7 place-items-center rounded-full bg-accent text-primary">
                  <ClipboardList size={14} />
                </div>
                <div className="absolute top-7 h-full w-px bg-border" />
              </div>
              <div className="flex-1 pb-4">
                <div className="flex flex-col justify-between gap-2 sm:flex-row">
                  <div className="text-sm font-bold">{a.decision}</div>
                  <div className="text-[10px] text-muted-foreground">{new Date(a.timestamp).toLocaleString()}</div>
                </div>
                <p className="mt-3 max-w-2xl text-xs leading-5 text-muted-foreground">{a.explanation}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge tone={String(a.humanReviewStatus).toLowerCase().includes("review") || a.humanReviewStatus === "PENDING" ? "warn" : "teal"}>
                    {a.humanReviewStatus}
                  </Badge>
                  <span className="mono text-[9px] text-muted-foreground">{a.modelVersion}</span>
                  {a.confidence !== undefined && (
                    <span className="text-[10px] text-muted-foreground">Confidence {pct(a.confidence)}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
