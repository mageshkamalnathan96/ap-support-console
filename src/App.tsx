import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { SummaryBar } from "./components/SummaryBar";
import { TicketDetail } from "./components/TicketDetail";
import { TicketList } from "./components/TicketList";
import type { Summary, Ticket, TicketDetail as Detail } from "./types";

export default function App() {
  const [filters, setFilters] = useState({ status: "", priority: "", q: "" });
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [selected, setSelected] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [list, sum] = await Promise.all([api.tickets(filters), api.summary()]);
      setTickets(list); setSummary(sum); setError(null);
    } catch (e) { setError((e as Error).message); }
  }, [filters]);

  useEffect(() => { refresh(); }, [refresh]);

  const select = async (id: string) => {
    try { setSelected(await api.ticket(id)); } catch (e) { setError((e as Error).message); }
  };
  const act = async (action: "resolve" | "escalate", note: string) => {
    if (!selected) return;
    await api.act(selected.id, action, note);
    await Promise.all([refresh(), select(selected.id)]);
  };

  return (
    <main>
      <h1>AP Support Console</h1>
      <p className="sub">Accounts payable support tickets: diagnose three-way match, duplicate and payment issues.</p>
      {error && <p role="alert" className="error">{error}</p>}
      <SummaryBar summary={summary} />
      <div className="layout">
        <TicketList tickets={tickets} selectedId={selected?.id ?? null} onSelect={select} filters={filters} onFiltersChange={setFilters} />
        {selected ? <TicketDetail key={selected.id} ticket={selected} onAction={act} /> : <p className="placeholder">Select a ticket to see its diagnosis.</p>}
      </div>
    </main>
  );
}
