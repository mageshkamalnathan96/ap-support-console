import { useState } from "react";
import type { TicketDetail as Detail } from "../types";

type Props = { ticket: Detail; onAction: (action: "resolve" | "escalate", note: string) => Promise<void> };

export function TicketDetail({ ticket, onAction }: Props) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { diagnosis } = ticket;
  const closed = ticket.status === "Resolved";

  async function submit(action: "resolve" | "escalate") {
    if (note.trim().length < 10) return setError("Add a note of at least 10 characters.");
    setBusy(true); setError(null);
    try { await onAction(action, note.trim()); setNote(""); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <section className="detail" aria-label="Ticket detail">
      <header>
        <h2>{ticket.id}: {ticket.title}</h2>
        <p>{ticket.client} · Vendor {ticket.vendor} · Invoice {ticket.invoice.invoiceNumber} · PO {ticket.invoice.poNumber ?? "none"}</p>
      </header>

      <h3>Three-way match</h3>
      <table>
        <thead><tr><th>Item</th><th>PO qty</th><th>Received</th><th>Invoiced</th><th>PO price</th><th>Invoice price</th><th>Check</th></tr></thead>
        <tbody>
          {diagnosis.matchRows.map((r) => (
            <tr key={r.item} className={r.issue ? "issue" : ""}>
              <td>{r.item}</td><td>{r.poQty ?? "—"}</td><td>{r.receivedQty ?? "—"}</td><td>{r.invoicedQty}</td>
              <td>{r.poPrice ?? "—"}</td><td>{r.invoicePrice}</td><td>{r.issue ?? "OK"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Root cause</h3>
      {diagnosis.findings.length === 0 ? <p className="ok">No issues found. The invoice can be released.</p> : (
        <ul className="findings">
          {diagnosis.findings.map((f) => (
            <li key={f.code + f.rootCause}><strong>{f.code}</strong> {f.rootCause}<br /><span>Fix: {f.recommendedFix}</span></li>
          ))}
        </ul>
      )}

      {closed ? <p className="resolution"><strong>Resolved:</strong> {ticket.resolution}</p> : (
        <div className="actions">
          <label htmlFor="note">Note to client</label>
          <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
          {error && <p role="alert" className="error">{error}</p>}
          <button disabled={busy} onClick={() => submit("resolve")}>Resolve</button>
          <button disabled={busy} className="secondary" onClick={() => submit("escalate")}>Escalate to developers</button>
        </div>
      )}
    </section>
  );
}
