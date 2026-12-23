export type Priority = "P1" | "P2" | "P3";
export type TicketStatus = "Open" | "Escalated" | "Resolved";
export type Ticket = {
  id: string; client: string; title: string; invoiceNumber: string; vendor: string;
  priority: Priority; status: TicketStatus; openedAt: string; resolution?: string; slaBreached: boolean;
};
export type MatchRow = {
  item: string; poQty: number | null; receivedQty: number | null; invoicedQty: number;
  poPrice: number | null; invoicePrice: number; issue: string | null;
};
export type Finding = { code: string; rootCause: string; recommendedFix: string };
export type TicketDetail = Ticket & {
  invoice: { invoiceNumber: string; poNumber: string | null; status: string };
  diagnosis: { matchRows: MatchRow[]; findings: Finding[]; canRelease: boolean };
};
export type Summary = { open: number; p1: number; slaBreached: number; resolved: number };
