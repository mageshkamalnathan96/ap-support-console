import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TicketDetail } from "../../src/components/TicketDetail";
import { TicketList } from "../../src/components/TicketList";
import type { Ticket, TicketDetail as Detail } from "../../src/types";

const ticket: Ticket = { id: "T-101", client: "Harbourview Foods", title: "Invoice stuck on price hold", invoiceNumber: "INV-9001",
  vendor: "Northwind Paper Supply", priority: "P2", status: "Open", openedAt: "2026-12-18T14:00:00Z", slaBreached: true };
const detail: Detail = { ...ticket, invoice: { invoiceNumber: "INV-9001", poNumber: "PO-4001", status: "On Hold" },
  diagnosis: { canRelease: false,
    matchRows: [{ item: "Copy paper (case)", poQty: 40, receivedQty: 40, invoicedQty: 40, poPrice: 42.5, invoicePrice: 46, issue: "Price above tolerance" }],
    findings: [{ code: "PRICE_VARIANCE", rootCause: "Price is 8.24% over PO.", recommendedFix: "Ask the buyer to approve." }] } };

describe("TicketList", () => {
  it("shows tickets with SLA status and selects one on click", async () => {
    const onSelect = vi.fn();
    render(<TicketList tickets={[ticket]} selectedId={null} onSelect={onSelect} filters={{ status: "", priority: "", q: "" }} onFiltersChange={() => {}} />);
    expect(screen.getByText("SLA breached")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /T-101/ }));
    expect(onSelect).toHaveBeenCalledWith("T-101");
  });
  it("reports filter changes", async () => {
    const onFiltersChange = vi.fn();
    render(<TicketList tickets={[]} selectedId={null} onSelect={() => {}} filters={{ status: "", priority: "", q: "" }} onFiltersChange={onFiltersChange} />);
    expect(screen.getByText("No tickets match these filters.")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Priority"), "P1");
    expect(onFiltersChange).toHaveBeenCalledWith({ status: "", priority: "P1", q: "" });
  });
});

describe("TicketDetail", () => {
  it("highlights the failing match row and shows the root cause", () => {
    render(<TicketDetail ticket={detail} onAction={vi.fn()} />);
    expect(screen.getByText("Price above tolerance").closest("tr")).toHaveClass("issue");
    expect(screen.getByText(/8.24% over PO/)).toBeInTheDocument();
  });
  it("blocks a short note and does not call the API", async () => {
    const onAction = vi.fn();
    render(<TicketDetail ticket={detail} onAction={onAction} />);
    await userEvent.type(screen.getByLabelText("Note to client"), "ok");
    await userEvent.click(screen.getByRole("button", { name: "Resolve" }));
    expect(screen.getByRole("alert")).toHaveTextContent("at least 10 characters");
    expect(onAction).not.toHaveBeenCalled();
  });
  it("sends the trimmed note when resolving", async () => {
    const onAction = vi.fn().mockResolvedValue(undefined);
    render(<TicketDetail ticket={detail} onAction={onAction} />);
    await userEvent.type(screen.getByLabelText("Note to client"), "  Buyer approved the new price.  ");
    await userEvent.click(screen.getByRole("button", { name: "Resolve" }));
    expect(onAction).toHaveBeenCalledWith("resolve", "Buyer approved the new price.");
  });
});
