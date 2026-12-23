import express from "express";
import { invoices, purchaseOrders, receipts, seedTickets, Ticket, vendors } from "./data";
import { diagnose, slaBreached } from "./rules";

export function createApp(now: () => Date = () => new Date()) {
  const app = express();
  app.use(express.json());
  let tickets: Ticket[] = seedTickets();

  const invoiceFor = (t: Ticket) =>
    invoices.filter((i) => i.invoiceNumber === t.invoiceNumber && i.vendorId === t.vendorId)
      .find((i) => i.status !== "Paid")!;
  const view = (t: Ticket) => ({
    ...t, vendor: vendors[t.vendorId],
    slaBreached: t.status !== "Resolved" && slaBreached(t.openedAt, t.priority, now()),
  });

  app.post("/api/reset", (_req, res) => { tickets = seedTickets(); res.status(204).end(); });

  app.get("/api/summary", (_req, res) => {
    const active = tickets.filter((t) => t.status !== "Resolved");
    res.json({
      open: active.length,
      p1: active.filter((t) => t.priority === "P1").length,
      slaBreached: active.filter((t) => view(t).slaBreached).length,
      resolved: tickets.length - active.length,
    });
  });

  app.get("/api/tickets", (req, res) => {
    const { status, priority, q } = req.query as Record<string, string | undefined>;
    let list = tickets;
    if (status) list = list.filter((t) => t.status === status);
    if (priority) list = list.filter((t) => t.priority === priority);
    if (q) {
      const s = q.toLowerCase();
      list = list.filter((t) => [t.id, t.client, t.title, t.invoiceNumber].some((v) => v.toLowerCase().includes(s)));
    }
    res.json(list.map(view));
  });

  app.get("/api/tickets/:id", (req, res) => {
    const t = tickets.find((x) => x.id === req.params.id);
    if (!t) return res.status(404).json({ error: "Ticket not found" });
    const inv = invoiceFor(t);
    res.json({ ...view(t), invoice: inv, diagnosis: diagnose(inv, invoices, purchaseOrders, receipts) });
  });

  const update = (action: "Resolved" | "Escalated") => (req: express.Request, res: express.Response) => {
    const t = tickets.find((x) => x.id === req.params.id);
    if (!t) return res.status(404).json({ error: "Ticket not found" });
    if (t.status === "Resolved") return res.status(409).json({ error: "Ticket is already resolved" });
    const note = typeof req.body?.note === "string" ? req.body.note.trim() : "";
    if (note.length < 10) return res.status(400).json({ error: "A note of at least 10 characters is required" });
    t.status = action;
    t.resolution = note;
    res.json(view(t));
  };
  app.post("/api/tickets/:id/resolve", update("Resolved"));
  app.post("/api/tickets/:id/escalate", update("Escalated"));

  return app;
}
