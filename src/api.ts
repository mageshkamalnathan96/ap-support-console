import type { Summary, Ticket, TicketDetail } from "./types";

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...init });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body as T;
}

export const api = {
  summary: () => call<Summary>("/api/summary"),
  tickets: (filters: { status?: string; priority?: string; q?: string }) => {
    const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][]);
    return call<Ticket[]>(`/api/tickets?${qs}`);
  },
  ticket: (id: string) => call<TicketDetail>(`/api/tickets/${id}`),
  act: (id: string, action: "resolve" | "escalate", note: string) =>
    call<Ticket>(`/api/tickets/${id}/${action}`, { method: "POST", body: JSON.stringify({ note }) }),
};
