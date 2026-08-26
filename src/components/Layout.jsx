import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Bell,
  ClipboardList,
  Gauge,
  HelpCircle,
  LayoutDashboard,
  Menu,
  ScanSearch,
  Scale,
  Settings,
  ShieldAlert,
  Shield,
  X,
} from "lucide-react";
import { pageTitle } from "../lib/format.js";

const workspace = [
  { href: "/", label: "Command center", icon: LayoutDashboard },
  { href: "/analyzer", label: "Application analysis", icon: ScanSearch },
  { href: "/monitoring", label: "Customer monitoring", icon: Gauge },
];

const oversight = [
  { href: "/fairness", label: "Fairness audit", icon: Scale },
  { href: "/fraud", label: "Fraud center", icon: ShieldAlert },
  { href: "/audit", label: "Audit timeline", icon: ClipboardList },
];

function NavLink({ href, label, icon, active, onClick }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-[13px] font-medium ${
        active
          ? "bg-sidebar-accent text-sidebar-foreground"
          : "text-sidebar-foreground/60 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}

export default function Layout({ children }) {
  const [path] = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-300 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-sidebar-border px-6">
          <Link href="/" className="focus-ring flex items-center gap-3" data-testid="link-brand">
            <div className="grid size-8 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
              <Shield size={18} strokeWidth={2.5} />
            </div>
            <span className="text-[17px] font-semibold tracking-[-0.03em]">RiskLens</span>
          </Link>
          <button
            className="rounded-md p-1 text-sidebar-foreground/60 md:hidden"
            onClick={() => setOpen(false)}
            data-testid="button-close-menu"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-7">
          <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-sidebar-foreground/45">
            Workspace
          </div>
          <nav className="space-y-1">
            {workspace.map((item) => (
              <NavLink
                key={item.href}
                {...item}
                icon={<item.icon size={17} />}
                active={item.href === "/" ? path === "/" : path.startsWith(item.href)}
                onClick={() => setOpen(false)}
              />
            ))}
          </nav>
          <div className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-sidebar-foreground/45">
            Oversight
          </div>
          <nav className="space-y-1">
            {oversight.map((item) => (
              <NavLink
                key={item.href}
                {...item}
                icon={<item.icon size={17} />}
                active={path.startsWith(item.href)}
                onClick={() => setOpen(false)}
              />
            ))}
          </nav>
        </div>
        <div className="border-t border-sidebar-border p-3">
          <NavLink
            href="/settings"
            label="Settings"
            icon={<Settings size={17} />}
            active={path.startsWith("/settings")}
            onClick={() => setOpen(false)}
          />
          <div className="mt-4 flex items-center gap-3 rounded-lg bg-sidebar-accent px-3 py-3">
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-primary/20 text-xs font-bold text-sidebar-primary">
              AS
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold">Avery Stone</div>
              <div className="truncate text-[11px] text-sidebar-foreground/50">Senior underwriter</div>
            </div>
          </div>
        </div>
      </aside>
      {open && (
        <button
          className="fixed inset-0 z-30 bg-slate-950/30 md:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
          data-testid="button-overlay"
        />
      )}
      <div className="md:pl-[250px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-border bg-background/90 px-5 backdrop-blur md:px-9">
          <div className="flex items-center gap-3">
            <button
              className="rounded-md p-2 text-muted-foreground md:hidden"
              onClick={() => setOpen(true)}
              data-testid="button-open-menu"
            >
              <Menu size={18} />
            </button>
            <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <span>Workspace</span>
              <span className="text-border">/</span>
              <span className="font-medium text-foreground">{pageTitle(path)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="focus-ring rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              data-testid="button-help"
              aria-label="Help"
            >
              <HelpCircle size={18} />
            </button>
            <button
              className="focus-ring relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              data-testid="button-notifications"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[hsl(var(--chart-2))]" />
            </button>
            <div className="ml-2 hidden h-7 w-px bg-border sm:block" />
            <div className="ml-1 grid size-8 place-items-center rounded-full bg-[hsl(var(--primary)/.12)] text-[11px] font-bold text-primary">
              AS
            </div>
          </div>
        </header>
        <main className="page-enter mx-auto w-full max-w-[1480px] px-5 py-7 md:px-9 md:py-9">{children}</main>
      </div>
    </div>
  );
}
