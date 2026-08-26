import { Link } from "wouter";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[55dvh] w-full items-center justify-center">
      <div className="mx-4 w-full max-w-md rounded-lg border border-card-border bg-card p-8">
        <div className="mb-5 grid size-10 place-items-center rounded-md bg-accent text-primary">404</div>
        <div className="mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Route not found</div>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">This view does not exist.</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The address may be out of date or the record may have moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground"
          data-testid="link-return-home"
        >
          <Home size={14} /> Return to command center
        </Link>
      </div>
    </div>
  );
}
