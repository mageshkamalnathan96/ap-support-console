// Seed data for a fictional company. All vendors, POs and invoices are made up.
export type Line = { item: string; qty: number; unitPrice: number };
export type PurchaseOrder = { poNumber: string; vendorId: string; lines: Line[] };
export type Receipt = { poNumber: string; lines: { item: string; qtyReceived: number }[] };
export type Invoice = {
  invoiceNumber: string; vendorId: string; poNumber: string | null;
  lines: Line[]; status: "On Hold" | "Validated" | "Paid"; paymentExport?: "Failed" | "Sent";
};
export type Priority = "P1" | "P2" | "P3";
export type TicketStatus = "Open" | "Escalated" | "Resolved";
export type Ticket = {
  id: string; client: string; title: string; invoiceNumber: string; vendorId: string;
  priority: Priority; status: TicketStatus; openedAt: string; resolution?: string;
};

export const vendors: Record<string, string> = {
  V100: "Northwind Paper Supply", V200: "Lakeshore Logistics", V300: "Maple Office Furniture",
};

export const purchaseOrders: PurchaseOrder[] = [
  { poNumber: "PO-4001", vendorId: "V100", lines: [{ item: "Copy paper (case)", qty: 40, unitPrice: 42.5 }] },
  { poNumber: "PO-4002", vendorId: "V200", lines: [{ item: "Freight - Toronto to Ottawa", qty: 3, unitPrice: 1250 }] },
  { poNumber: "PO-4003", vendorId: "V300", lines: [{ item: "Office chair", qty: 12, unitPrice: 310 }, { item: "Standing desk", qty: 6, unitPrice: 720 }] },
  { poNumber: "PO-4004", vendorId: "V100", lines: [{ item: "Toner cartridge", qty: 20, unitPrice: 95 }] },
  { poNumber: "PO-4005", vendorId: "V200", lines: [{ item: "Pallet storage (month)", qty: 1, unitPrice: 2200 }] },
];

export const receipts: Receipt[] = [
  { poNumber: "PO-4001", lines: [{ item: "Copy paper (case)", qtyReceived: 40 }] },
  { poNumber: "PO-4002", lines: [{ item: "Freight - Toronto to Ottawa", qtyReceived: 3 }] },
  { poNumber: "PO-4003", lines: [{ item: "Office chair", qtyReceived: 8 }, { item: "Standing desk", qtyReceived: 6 }] },
  { poNumber: "PO-4004", lines: [{ item: "Toner cartridge", qtyReceived: 20 }] },
  { poNumber: "PO-4005", lines: [{ item: "Pallet storage (month)", qtyReceived: 1 }] },
];

export const invoices: Invoice[] = [
  { invoiceNumber: "INV-9001", vendorId: "V100", poNumber: "PO-4001", lines: [{ item: "Copy paper (case)", qty: 40, unitPrice: 46.0 }], status: "On Hold" },
  { invoiceNumber: "INV-9002", vendorId: "V200", poNumber: "PO-4002", lines: [{ item: "Freight - Toronto to Ottawa", qty: 3, unitPrice: 1250 }], status: "Validated", paymentExport: "Failed" },
  { invoiceNumber: "INV-9003", vendorId: "V300", poNumber: "PO-4003", lines: [{ item: "Office chair", qty: 12, unitPrice: 310 }, { item: "Standing desk", qty: 6, unitPrice: 720 }], status: "On Hold" },
  { invoiceNumber: "INV-9004", vendorId: "V100", poNumber: null, lines: [{ item: "Toner cartridge", qty: 20, unitPrice: 95 }], status: "On Hold" },
  { invoiceNumber: "INV-9005", vendorId: "V200", poNumber: "PO-4005", lines: [{ item: "Pallet storage (month)", qty: 1, unitPrice: 2200 }], status: "Paid" },
  { invoiceNumber: "INV-9005", vendorId: "V200", poNumber: "PO-4005", lines: [{ item: "Pallet storage (month)", qty: 1, unitPrice: 2200 }], status: "On Hold" },
  { invoiceNumber: "INV-9006", vendorId: "V100", poNumber: "PO-4004", lines: [{ item: "Toner cartridge", qty: 20, unitPrice: 95.9 }], status: "Validated" },
];

export const seedTickets = (): Ticket[] => [
  { id: "T-101", client: "Harbourview Foods", title: "Invoice stuck on price hold", invoiceNumber: "INV-9001", vendorId: "V100", priority: "P2", status: "Open", openedAt: "2026-12-18T14:00:00Z" },
  { id: "T-102", client: "Harbourview Foods", title: "Vendor not paid in last payment run", invoiceNumber: "INV-9002", vendorId: "V200", priority: "P1", status: "Open", openedAt: "2026-12-21T09:30:00Z" },
  { id: "T-103", client: "Cedar Health Group", title: "Chairs invoice on quantity hold", invoiceNumber: "INV-9003", vendorId: "V300", priority: "P2", status: "Open", openedAt: "2026-12-20T16:15:00Z" },
  { id: "T-104", client: "Cedar Health Group", title: "Invoice cannot be matched", invoiceNumber: "INV-9004", vendorId: "V100", priority: "P3", status: "Open", openedAt: "2026-12-15T11:00:00Z" },
  { id: "T-105", client: "Trillium Transit", title: "Possible duplicate invoice", invoiceNumber: "INV-9005", vendorId: "V200", priority: "P1", status: "Open", openedAt: "2026-12-22T08:45:00Z" },
  { id: "T-106", client: "Trillium Transit", title: "Check why toner invoice passed", invoiceNumber: "INV-9006", vendorId: "V100", priority: "P3", status: "Resolved", openedAt: "2026-12-10T10:00:00Z", resolution: "Within 2% price tolerance; no action needed." },
];
