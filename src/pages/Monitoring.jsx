import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useSearch } from "wouter";
import { Activity, Plus } from "lucide-react";
import { api } from "../lib/api.js";
import { bandTone, initials } from "../lib/format.js";
import { Badge, Card, EmptyState, ErrorState, PageHeader, Skeleton, Toast } from "../components/ui.jsx";

function Chart({ points }) {
  return (
    <div className="relative h-[230px] border-b border-l border-border">
      <div className="absolute inset-0 flex flex-col justify-between text-[9px] text-muted-foreground">
        {[100, 75, 50, 25, 0].map((n) => (
          <div key={n} className="relative border-t border-dashed border-border/70">
            <span className="absolute -left-7 -top-2">{n}</span>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex items-end justify-between px-4">
        {points.map((p) => (
          <div key={`${p.date}-${p.label}`} className="group relative flex h-full flex-1 items-end justify-center">
            <div
              className="mb-[calc(var(--score)*1%)] size-2.5 rounded-full border-2 border-card bg-primary"
              style={{ "--score": p.score }}
              title={`${p.label}: ${p.score}`}
            />
            <span className="absolute -bottom-6 whitespace-nowrap text-[9px] text-muted-foreground">{p.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Monitoring() {
  const search = useSearch();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const apps = useQuery({ queryKey: ["/api/applications"], queryFn: () => api("/api/applications") });
  const selected = useMemo(() => new URLSearchParams(search).get("id") || apps.data?.[0]?.id || "", [search, apps.data]);
  const d = (apps.data || []).find((a) => a.id === selected);
  const hist = useQuery({
    queryKey: ["/api/applications", selected, "risk-history"],
    queryFn: () => api(`/api/applications/${selected}/risk-history`),
    enabled: !!selected,
  });
  const ev = useQuery({
    queryKey: ["/api/applications", selected, "events"],
    queryFn: () => api(`/api/applications/${selected}/events`),
    enabled: !!selected,
  });
  const [type, setType] = useState("Payment received");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  const add = useMutation({
    mutationFn: () => api(`/api/applications/${selected}/events`, { method: "POST", body: { type, note: note || undefined } }),
    onSuccess: () => {
      setNote("");
      setMsg("Behavior event recorded");
      qc.invalidateQueries({ queryKey: ["/api/applications", selected, "risk-history"] });
      qc.invalidateQueries({ queryKey: ["/api/applications", selected, "events"] });
      qc.invalidateQueries({ queryKey: ["/api/applications"] });
    },
    onError: () => setMsg("Could not record event"),
  });

  const points = hist.data ?? [];
  const events = ev.data ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Portfolio / Signals"
        title="Customer monitoring"
        description="Track risk movement and add observed behavior as the customer relationship develops."
        action={
          <Link href="/" className="focus-ring rounded-md border border-border px-3 py-2.5 text-xs font-semibold hover:bg-muted" data-testid="link-monitoring-queue">
            Browse applications
          </Link>
        }
      />
      <Card className="mb-6 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {d && (
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                {initials(d.applicantName)}
              </div>
              <div>
                <div className="text-sm font-semibold">{d.applicantName}</div>
                <div className="mono mt-0.5 text-[10px] text-muted-foreground">{d.id}</div>
              </div>
              <Badge tone={bandTone(d.riskBand)}>{d.riskBand}</Badge>
            </div>
          )}
          <select
            value={selected}
            onChange={(e) => setLocation(`/monitoring?id=${e.target.value}`)}
            className="focus-ring ml-auto h-9 max-w-[220px] rounded-md border border-input bg-background px-2 text-xs outline-none"
            data-testid="select-monitored-customer"
          >
            {(apps.data ?? []).map((T) => (
              <option key={T.id} value={T.id}>
                {T.applicantName}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {!selected ? (
        <EmptyState title="No application selected" message="Choose a customer to begin monitoring." />
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,.6fr)]">
            <Card className="p-5 md:p-6">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="text-sm font-bold">Risk history</h2>
                  <p className="mt-1 text-xs text-muted-foreground">Model score over recorded observations</p>
                </div>
                {d && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Current score</div>
                    <div className="mt-1 text-sm font-bold">{d.riskScore}</div>
                  </div>
                )}
              </div>
              {hist.isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-36 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ) : hist.isError ? (
                <ErrorState retry={() => hist.refetch()} />
              ) : points.length === 0 ? (
                <EmptyState title="No risk history" message="Behavior events will create a timeline for this customer." />
              ) : (
                <>
                  <Chart points={points} />
                  <div className="mt-10 flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span className="size-2 rounded-full bg-primary" /> Lower is healthier
                  </div>
                </>
              )}
            </Card>
            <Card className="p-5">
              <div className="mb-4 flex items-center gap-2">
                <Activity size={16} className="text-primary" />
                <div>
                  <h2 className="text-sm font-bold">Log behavior</h2>
                  <p className="mt-1 text-xs text-muted-foreground">Record a customer signal</p>
                </div>
              </div>
              <div className="space-y-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground" htmlFor="event-type">
                  Event type
                </label>
                <select
                  id="event-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="focus-ring h-10 w-full rounded-md border border-input bg-background px-3 text-xs outline-none"
                  data-testid="select-event-type"
                >
                  {["Payment received", "Income change", "Credit inquiry", "Address change", "Manual observation"].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
                <label className="block pt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground" htmlFor="event-note">
                  Note <span className="font-normal normal-case">(optional)</span>
                </label>
                <textarea
                  id="event-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add context for the event"
                  className="focus-ring min-h-[78px] w-full resize-none rounded-md border border-input bg-background p-3 text-xs outline-none placeholder:text-muted-foreground"
                  data-testid="textarea-event-note"
                />
                <button
                  onClick={() => add.mutate()}
                  disabled={!selected || add.isPending}
                  className="focus-ring flex w-full items-center justify-center gap-2 rounded-md bg-primary px-3 py-3 text-xs font-bold text-primary-foreground disabled:opacity-60"
                  data-testid="button-add-event"
                >
                  <Plus size={15} />
                  {add.isPending ? "Recording…" : "Record event"}
                </button>
                {msg && <div className="text-xs text-primary">{msg}</div>}
              </div>
            </Card>
          </div>
          <Card className="mt-6 overflow-hidden">
            <div className="border-b border-card-border px-5 py-5">
              <h2 className="text-sm font-bold">Behavior events</h2>
              <p className="mt-1 text-xs text-muted-foreground">Recent observations that influence monitoring</p>
            </div>
            {events.length === 0 ? (
              <div className="px-5 py-8 text-xs text-muted-foreground">Add the first behavior event to begin a customer timeline.</div>
            ) : (
              <div className="divide-y divide-card-border">
                {events.map((T) => (
                  <div key={T.id} className="flex items-center gap-4 px-5 py-4">
                    <div className="grid size-8 place-items-center rounded-full bg-muted text-primary">
                      <Activity size={14} />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-bold">{T.type}</div>
                      <div className="mt-1 text-[10px] text-muted-foreground">{T.note || "No note"}</div>
                    </div>
                    <div className="mono text-xs font-bold">{new Date(T.timestamp).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
      <Toast onClose={() => setMsg("")}>{msg.includes("Could") ? msg : ""}</Toast>
    </div>
  );
}
