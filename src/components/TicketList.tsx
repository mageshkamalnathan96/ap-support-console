import type { Ticket } from "../types";

type Props = {
  tickets: Ticket[]; selectedId: string | null; onSelect: (id: string) => void;
  filters: { status: string; priority: string; q: string };
  onFiltersChange: (f: { status: string; priority: string; q: string }) => void;
};

export function TicketList({ tickets, selectedId, onSelect, filters, onFiltersChange }: Props) {
  return (
    <section className="list" aria-label="Tickets">
      <div className="filters">
        <input aria-label="Search tickets" placeholder="Search client, invoice, ID" value={filters.q}
          onChange={(e) => onFiltersChange({ ...filters, q: e.target.value })} />
        <select aria-label="Status" value={filters.status} onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option><option>Open</option><option>Escalated</option><option>Resolved</option>
        </select>
        <select aria-label="Priority" value={filters.priority} onChange={(e) => onFiltersChange({ ...filters, priority: e.target.value })}>
          <option value="">All priorities</option><option>P1</option><option>P2</option><option>P3</option>
        </select>
      </div>
      {tickets.length === 0 ? <p className="empty">No tickets match these filters.</p> : (
        <ul>
          {tickets.map((t) => (
            <li key={t.id}>
              <button className={t.id === selectedId ? "row selected" : "row"} onClick={() => onSelect(t.id)}>
                <span className={`pill ${t.priority}`}>{t.priority}</span>
                <span className="main"><strong>{t.id}</strong> {t.title}<small>{t.client} · {t.invoiceNumber}</small></span>
                <span className="status">{t.status}{t.slaBreached && <em className="sla"> SLA breached</em>}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
