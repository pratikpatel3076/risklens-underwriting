import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowUpRight, Search } from "lucide-react";
import { api } from "../lib/api.js";
import { bandTone, initials, money, pct, recTone } from "../lib/format.js";
import { Badge, Card, ErrorState, PageHeader, Skeleton, StatCard } from "../components/ui.jsx";

export default function CommandCenter() {
  const q = useQuery({ queryKey: ["/api/applications"], queryFn: () => api("/api/applications") });
  const list = q.data ?? [];
  const [band, setBand] = useState("All");
  const [search, setSearch] = useState("");
  const rows = useMemo(
    () =>
      list.filter(
        (p) =>
          (band === "All" || p.riskBand.toLowerCase() === band.toLowerCase()) &&
          `${p.applicantName} ${p.id}`.toLowerCase().includes(search.toLowerCase())
      ),
    [list, band, search]
  );
  const review = list.filter((p) => p.recommendation).filter((p) => p.recommendation.toLowerCase().includes("review")).length;
  const approved = list.filter((p) => p.recommendation.toLowerCase().includes("approve")).length;
  const dist = ["LOW", "MEDIUM", "HIGH"].map((b) => ({
    band: b,
    n: list.filter((p) => p.riskBand === b).length,
  }));
  const maxN = Math.max(1, ...dist.map((d) => d.n));
  const recent = list.slice(0, 5);

  return (
    <div>
      <PageHeader
        eyebrow="Underwriting / Today"
        title="Command center"
        description="A clear read on the queue, model signals, and decisions that need a human eye."
        action={
          <Link
            href="/analyzer"
            className="focus-ring inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90"
            data-testid="link-open-analyzer"
          >
            Open analyzer <ArrowUpRight size={15} />
          </Link>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Applications in queue" value={q.isLoading ? "—" : String(list.length)} detail="Synthetic applications" />
        <StatCard
          label="Needs human review"
          value={q.isLoading ? "—" : String(review)}
          detail="Prioritized by confidence"
          tone={review > 0 ? "warn" : "good"}
        />
        <StatCard
          label="Approval rate"
          value={list.length ? `${Math.round((approved / list.length) * 100)}%` : "—"}
          detail="Current queue"
          tone="good"
        />
        <StatCard
          label="Model confidence"
          value={list.length ? pct(list.reduce((s, p) => s + p.confidence, 0) / list.length) : "—"}
          detail="Weighted average"
        />
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,.85fr)]">
        <Card>
          <div className="flex flex-col gap-4 border-b border-card-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold">Application queue</h2>
              <p className="mt-1 text-xs text-muted-foreground">Sorted by most recently updated</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search queue"
                  className="focus-ring h-9 w-[150px] rounded-md border border-input bg-background pl-9 pr-3 text-xs outline-none placeholder:text-muted-foreground"
                  data-testid="input-search-queue"
                />
              </div>
              <select
                value={band}
                onChange={(e) => setBand(e.target.value)}
                className="focus-ring h-9 rounded-md border border-input bg-background px-2 text-xs font-medium outline-none"
                data-testid="select-risk-filter"
              >
                {["All", "Low", "Medium", "High"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
          </div>
          {q.isLoading ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : q.isError ? (
            <ErrorState retry={() => q.refetch()} />
          ) : rows.length === 0 ? (
            <div className="px-5 py-10 text-center text-xs text-muted-foreground">Try a different risk band or search term.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-muted/55 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3">Applicant</th>
                    <th className="px-3 py-3">Requested</th>
                    <th className="px-3 py-3">Risk</th>
                    <th className="px-3 py-3">Recommendation</th>
                    <th className="px-3 py-3">Confidence</th>
                    <th className="px-5 py-3 text-right" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id} className="border-t border-card-border transition-colors hover:bg-muted/35">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                            {initials(p.applicantName)}
                          </div>
                          <div>
                            <div className="text-sm font-semibold">{p.applicantName}</div>
                            <div className="mono mt-0.5 text-[9px] text-muted-foreground">{p.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4 text-xs font-medium">{money(p.requestedAmount)}</td>
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`size-1.5 rounded-full ${
                              bandTone(p.riskBand) === "good"
                                ? "bg-[hsl(158_43%_43%)]"
                                : bandTone(p.riskBand) === "bad"
                                  ? "bg-destructive"
                                  : "bg-[hsl(var(--chart-2))]"
                            }`}
                          />
                          <span className="text-xs">
                            {p.riskBand} <span className="text-muted-foreground">({p.riskScore})</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-4">
                        <Badge tone={recTone(p.recommendation)}>{p.recommendation}</Badge>
                      </td>
                      <td className="px-3 py-4 text-xs font-semibold">{pct(p.confidence)}</td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/analyzer?id=${p.id}`}
                          className="focus-ring inline-flex rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                          aria-label={`Analyze ${p.applicantName}`}
                        >
                          <ArrowUpRight size={17} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-card-border px-5 py-5">
            <div>
              <h2 className="text-sm font-bold">Recent decisions</h2>
              <p className="mt-1 text-xs text-muted-foreground">Latest model outcomes</p>
            </div>
            <Link href="/audit" className="text-[11px] font-bold text-primary hover:underline" data-testid="link-view-audit">
              View audit
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="px-5 py-8 text-xs text-muted-foreground">Decisions will appear here after analysis.</div>
          ) : (
            <div className="divide-y divide-card-border">
              {recent.map((p) => (
                <Link
                  key={p.id}
                  href={`/analyzer?id=${p.id}`}
                  className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-muted/35"
                >
                  <div
                    className={`grid size-8 place-items-center rounded-full ${
                      recTone(p.recommendation) === "good"
                        ? "bg-[hsl(158_35%_91%)] text-[hsl(161_42%_28%)]"
                        : recTone(p.recommendation) === "bad"
                          ? "bg-[hsl(5_55%_92%)] text-destructive"
                          : "bg-[hsl(38_72%_91%)] text-[hsl(31_69%_32%)]"
                    } text-[10px] font-bold`}
                  >
                    {initials(p.applicantName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold">{p.applicantName}</div>
                    <div className="mt-1 text-[10px] text-muted-foreground">{p.recommendation}</div>
                  </div>
                  <div className="mono text-[10px] text-muted-foreground">{p.id}</div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold">Queue health</h2>
              <p className="mt-1 text-xs text-muted-foreground">Risk distribution across active applications</p>
            </div>
            <Badge tone="teal">LIVE</Badge>
          </div>
          <div className="flex h-28 items-end gap-2">
            {dist.map((d) => (
              <div key={d.band} className="group relative flex-1 rounded-t-sm bg-primary/15 hover:bg-primary/30">
                <div
                  className="absolute bottom-0 w-full rounded-t-sm bg-primary transition-all"
                  style={{ height: `${(d.n / maxN) * 100}%` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between text-[10px] text-muted-foreground">
            {dist.map((d) => (
              <span key={d.band}>
                {d.band} ({d.n})
              </span>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold">Model status</div>
          </div>
          <div className="mt-5 space-y-3 border-t border-border/70 pt-4 text-[11px]">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Active version</span>
              <span className="mono font-bold">RL-4.1.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last calibration</span>
              <span className="font-semibold">Today, 04:10</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Inference latency</span>
              <span className="font-semibold">162 ms</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
