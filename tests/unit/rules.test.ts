import { describe, expect, it } from "vitest";
import { invoices, purchaseOrders, receipts } from "../../server/data";
import { diagnose, slaBreached } from "../../server/rules";

const inv = (n: string, status?: string) =>
  invoices.find((i) => i.invoiceNumber === n && (!status || i.status === status))!;
const run = (n: string, status?: string) => diagnose(inv(n, status), invoices, purchaseOrders, receipts);
const codes = (n: string, status?: string) => run(n, status).findings.map((f) => f.code);

describe("three-way match diagnosis", () => {
  it("flags a price over the 2% tolerance", () => {
    const d = run("INV-9001");
    expect(codes("INV-9001")).toEqual(["PRICE_VARIANCE"]);
    expect(d.findings[0].rootCause).toContain("8.24%");
    expect(d.canRelease).toBe(false);
  });
  it("accepts a price inside the tolerance (boundary)", () => {
    expect(codes("INV-9006")).toEqual([]); // 95.90 vs 95.00 = 0.95%
    expect(run("INV-9006").canRelease).toBe(true);
  });
  it("flags invoiced quantity above received quantity on the right line only", () => {
    const d = run("INV-9003");
    expect(codes("INV-9003")).toEqual(["QTY_VARIANCE"]);
    expect(d.matchRows.map((r) => r.issue)).toEqual(["Invoiced more than received", null]);
  });
  it("flags an invoice with no PO", () => expect(codes("INV-9004")).toEqual(["NO_PO"]));
  it("flags a duplicate invoice number for the same vendor", () =>
    expect(codes("INV-9005", "On Hold")).toEqual(["DUPLICATE"]));
  it("treats a failed payment export as an integration issue that does not block release", () => {
    expect(codes("INV-9002")).toEqual(["PAYMENT_EXPORT_FAILED"]);
    expect(run("INV-9002").canRelease).toBe(true);
  });
});

describe("SLA", () => {
  const opened = "2026-12-22T08:00:00Z";
  it("is not breached exactly at the limit", () =>
    expect(slaBreached(opened, "P1", new Date("2026-12-22T12:00:00Z"))).toBe(false));
  it("is breached just after the limit", () =>
    expect(slaBreached(opened, "P1", new Date("2026-12-22T12:01:00Z"))).toBe(true));
});
