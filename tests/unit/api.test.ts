import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../server/app";

const NOW = new Date("2026-12-22T12:00:00Z");
let app: ReturnType<typeof createApp>;
beforeEach(() => { app = createApp(() => NOW); });

describe("REST API", () => {
  it("lists tickets and filters by priority and search", async () => {
    expect((await request(app).get("/api/tickets")).body).toHaveLength(6);
    const p1 = await request(app).get("/api/tickets?priority=P1");
    expect(p1.body.map((t: { id: string }) => t.id)).toEqual(["T-102", "T-105"]);
    const q = await request(app).get("/api/tickets?q=cedar");
    expect(q.body.map((t: { id: string }) => t.id)).toEqual(["T-103", "T-104"]);
  });
  it("returns a summary with SLA breaches", async () => {
    const res = await request(app).get("/api/summary");
    expect(res.body).toEqual({ open: 5, p1: 2, slaBreached: 4, resolved: 1 });
  });
  it("returns ticket detail with the diagnosis", async () => {
    const res = await request(app).get("/api/tickets/T-105");
    expect(res.status).toBe(200);
    expect(res.body.invoice.status).toBe("On Hold");
    expect(res.body.diagnosis.findings[0].code).toBe("DUPLICATE");
  });
  it("returns 404 for an unknown ticket", async () => {
    expect((await request(app).get("/api/tickets/T-999")).status).toBe(404);
  });
  it("requires a note of at least 10 characters to resolve", async () => {
    const res = await request(app).post("/api/tickets/T-101/resolve").send({ note: "done" });
    expect(res.status).toBe(400);
  });
  it("resolves a ticket, then refuses to resolve it again", async () => {
    const ok = await request(app).post("/api/tickets/T-101/resolve").send({ note: "Buyer approved PO price change." });
    expect(ok.body.status).toBe("Resolved");
    const again = await request(app).post("/api/tickets/T-101/resolve").send({ note: "Buyer approved PO price change." });
    expect(again.status).toBe(409);
    expect((await request(app).get("/api/summary")).body.resolved).toBe(2);
  });
  it("escalates a ticket", async () => {
    const res = await request(app).post("/api/tickets/T-102/escalate").send({ note: "Bank integration error, needs a developer." });
    expect(res.body.status).toBe("Escalated");
  });
});
