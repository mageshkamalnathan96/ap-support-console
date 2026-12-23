import { Invoice, PurchaseOrder, Receipt } from "./data";

export const PRICE_TOLERANCE = 0.02; // 2% unit price variance allowed

export type MatchRow = {
  item: string; poQty: number | null; receivedQty: number | null; invoicedQty: number;
  poPrice: number | null; invoicePrice: number; issue: string | null;
};
export type Finding = { code: string; rootCause: string; recommendedFix: string };
export type Diagnosis = { matchRows: MatchRow[]; findings: Finding[]; canRelease: boolean };

const round = (n: number) => Math.round(n * 100) / 100;

/** Three-way match (PO vs receipt vs invoice) plus duplicate and payment-export checks. */
export function diagnose(inv: Invoice, all: Invoice[], pos: PurchaseOrder[], recs: Receipt[]): Diagnosis {
  const findings: Finding[] = [];
  const po = inv.poNumber ? pos.find((p) => p.poNumber === inv.poNumber) : undefined;
  const rec = inv.poNumber ? recs.find((r) => r.poNumber === inv.poNumber) : undefined;

  if (!po) {
    findings.push({
      code: "NO_PO",
      rootCause: "Invoice has no matching purchase order, so the three-way match cannot run.",
      recommendedFix: "Ask the vendor for the PO number, or route the invoice for non-PO approval.",
    });
  }

  const matchRows: MatchRow[] = inv.lines.map((line) => {
    const poLine = po?.lines.find((l) => l.item === line.item);
    const recLine = rec?.lines.find((l) => l.item === line.item);
    let issue: string | null = null;
    if (po && !poLine) issue = "Item not on PO";
    else if (poLine && recLine && line.qty > recLine.qtyReceived) issue = "Invoiced more than received";
    else if (poLine && Math.abs(line.unitPrice - poLine.unitPrice) / poLine.unitPrice > PRICE_TOLERANCE)
      issue = "Price above tolerance";
    return {
      item: line.item, poQty: poLine?.qty ?? null, receivedQty: recLine?.qtyReceived ?? null,
      invoicedQty: line.qty, poPrice: poLine?.unitPrice ?? null, invoicePrice: line.unitPrice, issue,
    };
  });

  for (const r of matchRows) {
    if (r.issue === "Invoiced more than received")
      findings.push({
        code: "QTY_VARIANCE",
        rootCause: `${r.item}: invoiced ${r.invoicedQty} but only ${r.receivedQty} received.`,
        recommendedFix: "Confirm the remaining delivery with the warehouse and record the receipt, or request a credit memo.",
      });
    if (r.issue === "Price above tolerance") {
      const pct = round(((r.invoicePrice - (r.poPrice as number)) / (r.poPrice as number)) * 100);
      findings.push({
        code: "PRICE_VARIANCE",
        rootCause: `${r.item}: invoice price ${r.invoicePrice} is ${pct}% over the PO price ${r.poPrice} (tolerance ${PRICE_TOLERANCE * 100}%).`,
        recommendedFix: "Ask the buyer to approve a PO price change, or ask the vendor for a corrected invoice.",
      });
    }
    if (r.issue === "Item not on PO")
      findings.push({ code: "ITEM_NOT_ON_PO", rootCause: `${r.item} is not on ${inv.poNumber}.`, recommendedFix: "Ask the buyer to amend the PO." });
  }

  const dupes = all.filter((o) => o !== inv && o.vendorId === inv.vendorId && o.invoiceNumber === inv.invoiceNumber);
  if (dupes.length)
    findings.push({
      code: "DUPLICATE",
      rootCause: `Invoice ${inv.invoiceNumber} already exists for this vendor (status: ${dupes.map((d) => d.status).join(", ")}).`,
      recommendedFix: "Do not release. Cancel the duplicate and confirm with the vendor.",
    });

  if (inv.paymentExport === "Failed")
    findings.push({
      code: "PAYMENT_EXPORT_FAILED",
      rootCause: "Invoice is validated, but the payment file export to the bank integration failed.",
      recommendedFix: "Check the integration error log, fix the vendor bank details if needed, and re-run the payment export.",
    });

  const blocking = findings.some((f) => f.code !== "PAYMENT_EXPORT_FAILED");
  return { matchRows, findings, canRelease: !blocking };
}

/** Hours a ticket has been open; P1 = 4h, P2 = 24h, P3 = 72h SLA. */
export const SLA_HOURS = { P1: 4, P2: 24, P3: 72 } as const;
export function slaBreached(openedAt: string, priority: keyof typeof SLA_HOURS, now: Date): boolean {
  return (now.getTime() - new Date(openedAt).getTime()) / 36e5 > SLA_HOURS[priority];
}
