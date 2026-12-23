import type { Summary } from "../types";

export function SummaryBar({ summary }: { summary: Summary | null }) {
  if (!summary) return null;
  const items: [string, number, string?][] = [
    ["Open tickets", summary.open], ["P1 open", summary.p1, "warn"],
    ["SLA breached", summary.slaBreached, "bad"], ["Resolved", summary.resolved],
  ];
  return (
    <section className="summary" aria-label="Summary">
      {items.map(([label, value, tone]) => (
        <div key={label} className={`stat ${tone ?? ""}`}>
          <span className="value" data-testid={`stat-${label}`}>{value}</span>
          <span className="label">{label}</span>
        </div>
      ))}
    </section>
  );
}
