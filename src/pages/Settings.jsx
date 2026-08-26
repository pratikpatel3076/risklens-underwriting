import { useState } from "react";
import { Cpu } from "lucide-react";
import { Card, PageHeader } from "../components/ui.jsx";

function Slider({ label, detail, value, min, max, suffix, onChange }) {
  return (
    <div className="mb-8">
      <div className="flex items-start justify-between gap-5">
        <div>
          <div className="text-xs font-bold">{label}</div>
          <p className="mt-1 max-w-md text-[11px] leading-5 text-muted-foreground">{detail}</p>
        </div>
        <div className="mono rounded-md bg-accent px-2.5 py-1.5 text-xs font-bold text-accent-foreground">
          {value}
          {suffix}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 w-full accent-[hsl(var(--primary))]"
      />
      <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
        <span>
          {min}
          {suffix}
        </span>
        <span>
          {max}
          {suffix}
        </span>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [bureau, setBureau] = useState(620);
  const [conf, setConf] = useState(68);
  const [saved, setSaved] = useState(false);

  return (
    <div>
      <PageHeader
        eyebrow="Workspace / Controls"
        title="Settings"
        description="Tune decision thresholds and understand the operating cost of your models."
        action={
          <button
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 2200);
            }}
            className="focus-ring rounded-md bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground"
            data-testid="button-save-settings"
          >
            {saved ? "Saved" : "Save changes"}
          </button>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,.7fr)]">
        <Card className="p-5 md:p-6">
          <div className="mb-6">
            <h2 className="text-sm font-bold">Decision thresholds</h2>
            <p className="mt-1 text-xs text-muted-foreground">Small changes can materially affect approval volume.</p>
          </div>
          <Slider
            label="Minimum bureau score"
            detail="Applications below this score are routed to review."
            value={bureau}
            min={500}
            max={800}
            suffix=""
            onChange={setBureau}
          />
          <Slider
            label="Human review confidence"
            detail="Below this confidence, a human must confirm the recommendation."
            value={conf}
            min={50}
            max={95}
            suffix="%"
            onChange={setConf}
          />
          <div className="mt-8 border-t border-card-border pt-6">
            <h2 className="text-sm font-bold">Active model weights</h2>
            <div className="mt-4 space-y-4">
              {[
                ["Repayment history", "32%"],
                ["Income stability", "24%"],
                ["Bureau profile", "26%"],
                ["Alternative data", "18%"],
              ].map(([h, g]) => (
                <div key={h}>
                  <div className="mb-2 flex justify-between text-xs">
                    <span>{h}</span>
                    <span className="mono text-muted-foreground">{g}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary/75" style={{ width: g }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="mb-5 flex items-center gap-2">
            <Cpu size={16} className="text-primary" />
            <div>
              <h2 className="text-sm font-bold">AI cost profile</h2>
              <p className="mt-1 text-xs text-muted-foreground">Current usage and allowance</p>
            </div>
          </div>
          <div className="rounded-md bg-muted/60 p-4">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">This month</div>
            <div className="mt-2 text-2xl font-bold tracking-[-0.06em]">$38.40</div>
            <div className="mt-1 text-[11px] text-muted-foreground">of $120.00 workspace allowance</div>
            <div className="mt-4 h-1.5 rounded-full bg-background">
              <div className="h-full w-[32%] rounded-full bg-primary" />
            </div>
          </div>
          <div className="mt-5 space-y-3 border-t border-card-border pt-4 text-[11px]">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Analysis calls</span>
              <span className="font-bold">1,032</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Average per analysis</span>
              <span className="font-bold">$0.037</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Model version</span>
              <span className="mono font-bold">RL-4.1.0</span>
            </div>
          </div>
          <div className="mt-6 rounded-md border border-primary/20 bg-accent p-3 text-[11px] leading-5 text-accent-foreground">
            Costs are estimates from inference tokens and are refreshed hourly.
          </div>
        </Card>
      </div>
    </div>
  );
}
