import { AlertTriangle, RefreshCw } from "lucide-react";

export function Card({ children, className = "" }) {
  return (
    <div className={`rounded-lg border border-card-border bg-card text-card-foreground ${className}`}>
      {children}
    </div>
  );
}

export function Badge({ tone = "neutral", children }) {
  const map = {
    good: "bg-[hsl(158_35%_91%)] text-[hsl(161_42%_28%)]",
    warn: "bg-[hsl(38_72%_91%)] text-[hsl(31_69%_32%)]",
    bad: "bg-[hsl(5_55%_92%)] text-[hsl(4_63%_38%)]",
    teal: "bg-accent text-accent-foreground",
    neutral: "bg-accent text-accent-foreground",
  };
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${map[tone] || map.neutral}`}>
      {children}
    </span>
  );
}

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <div className="mono mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">{eyebrow}</div>
        <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-foreground md:text-[34px]">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, message }) {
  return (
    <div className="flex min-h-[190px] flex-col items-center justify-center px-6 text-center">
      <div className="mb-3 grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
        <AlertTriangle size={16} />
      </div>
      <div className="text-sm font-semibold">{title}</div>
      <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">{message}</p>
    </div>
  );
}

export function ErrorState({ retry }) {
  return (
    <div className="flex min-h-[190px] flex-col items-center justify-center px-6 text-center">
      <div className="mb-3 grid size-10 place-items-center rounded-full bg-[hsl(5_55%_92%)] text-destructive">
        <AlertTriangle size={16} />
      </div>
      <div className="text-sm font-semibold">Unable to load this view</div>
      <p className="mt-1 text-xs text-muted-foreground">The service did not return a response.</p>
      {retry && (
        <button
          onClick={retry}
          data-testid="button-retry"
          className="mt-4 rounded-md border border-border px-3 py-2 text-xs font-semibold hover:bg-muted"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-md bg-muted ${className}`} />;
}

export function StatCard({ label, value, detail, tone }) {
  const dot =
    tone === "good" ? "bg-[hsl(158_43%_43%)]" : tone === "warn" ? "bg-[hsl(var(--chart-2))]" : "bg-primary";
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div className="text-xs font-medium text-muted-foreground">{label}</div>
        <span className={`mt-0.5 size-2 rounded-full ${dot}`} />
      </div>
      <div className="mt-4 text-[27px] font-semibold tracking-[-0.05em]">{value}</div>
      <div className="mt-1 text-[11px] text-muted-foreground">{detail}</div>
    </Card>
  );
}

export function Toast({ children, onClose }) {
  if (!children) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50 rounded-md border border-card-border bg-card px-4 py-3 text-xs font-semibold shadow-lg">
      <div className="flex items-center gap-3">
        <span>{children}</span>
        <button onClick={onClose} data-testid="button-dismiss-notice" className="text-muted-foreground">
          ×
        </button>
      </div>
    </div>
  );
}

export function NoticeRefresh({ onClick }) {
  return (
    <button
      onClick={onClick}
      data-testid="button-refresh-audit"
      className="focus-ring rounded-md border border-border px-3 py-2.5 text-xs font-semibold hover:bg-muted"
    >
      <span className="inline-flex items-center gap-1">
        <RefreshCw size={13} /> Refresh
      </span>
    </button>
  );
}
