import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ShieldAlert } from "lucide-react";
import { api } from "../lib/api.js";
import { initials } from "../lib/format.js";
import { Card, EmptyState, ErrorState, PageHeader } from "../components/ui.jsx";

export default function Fraud() {
  const a = useQuery({ queryKey: ["/api/fraud"], queryFn: () => api("/api/fraud") });
  const [filter, setFilter] = useState("All");
  const rows = (a.data ?? []).filter((u) => filter === "All" || u.level === filter);

  return (
    <div>
      <PageHeader
        eyebrow="Oversight / Integrity"
        title="Fraud center"
        description="Suspicious application signals requiring investigation before a decision is made."
        action={
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert size={14} /> Detection active
          </div>
        }
      />
      <div className="mb-6 flex items-center gap-2">
        {[
          ["All", "button-fraud-filter-all"],
          ["HIGH", "button-fraud-filter-high"],
          ["MEDIUM", "button-fraud-filter-medium"],
        ].map(([label, testid]) => (
          <button
            key={label}
            onClick={() => setFilter(label === "All" ? "All" : label)}
            data-testid={testid}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              filter === (label === "All" ? "All" : label)
                ? "bg-primary text-primary-foreground"
                : "border border-border hover:bg-muted"
            }`}
          >
            {label === "All" ? "All alerts" : label === "HIGH" ? "High priority" : "Medium"}
          </button>
        ))}
      </div>
      {a.isLoading ? (
        <Card className="h-48 animate-pulse bg-muted" />
      ) : a.isError ? (
        <ErrorState retry={() => a.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState title="No alerts" message="No suspicious applications meet this filter right now." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead className="bg-muted/55 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Application</th>
                  <th className="px-3 py-3">Fraud score</th>
                  <th className="px-3 py-3">Priority</th>
                  <th className="px-3 py-3">Signals</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.applicationId} className="border-t border-card-border hover:bg-muted/35" data-testid={`row-fraud-${u.applicationId}`}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid size-8 place-items-center rounded-full bg-[hsl(38_72%_91%)] text-[hsl(31_69%_32%)] text-[10px] font-bold">
                          {initials(u.applicantName)}
                        </div>
                        <div>
                          <div className="text-sm font-semibold">{u.applicantName}</div>
                          <div className="mono mt-1 text-[9px] text-muted-foreground">{u.applicationId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <span className="mono text-sm font-bold">{Math.round(u.score)}</span>
                      <span className="ml-1 text-[10px] text-muted-foreground">/ 100</span>
                    </td>
                    <td className="px-3 py-4 text-xs font-bold">{u.level}</td>
                    <td className="px-3 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(u.flags || []).map((f) => (
                          <span key={f} className="rounded bg-muted px-2 py-1 text-[10px] text-muted-foreground">
                            {f}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/analyzer?id=${u.applicationId}`}
                        className="focus-ring inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                        data-testid={`link-investigate-${u.applicationId}`}
                      >
                        Investigate
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
