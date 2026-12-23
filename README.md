# AP Support Console: React + TypeScript + Express

A small full-stack app for an accounts payable (AP) support team. Clients raise tickets when an invoice is stuck, and the console helps an analyst find the root cause, then resolve the ticket or escalate it to developers.

It is based on the kind of work I do in application support for an Oracle ERP accounts payable product: investigating invoice holds, duplicate invoices and failed payment exports, and explaining the fix to the client.

![AP Support Console](docs/screenshot.png)

All companies, vendors, purchase orders and invoices are made up.

## What it does

- **Ticket list** with search and filters (status, priority) and an SLA flag (P1 = 4 h, P2 = 24 h, P3 = 72 h).
- **Summary cards**: open tickets, open P1s, SLA breaches, resolved.
- **Three-way match** for the ticket's invoice: purchase order vs goods receipt vs invoice, line by line, with the failing line highlighted.
- **Root cause and recommended fix** for each finding:

| Code | Root cause | Blocks release? |
|---|---|---|
| `PRICE_VARIANCE` | Invoice unit price more than 2% over the PO price | Yes |
| `QTY_VARIANCE` | More invoiced than received | Yes |
| `NO_PO` | No purchase order, so the match cannot run | Yes |
| `ITEM_NOT_ON_PO` | Invoice line not on the PO | Yes |
| `DUPLICATE` | Same invoice number already exists for the vendor | Yes |
| `PAYMENT_EXPORT_FAILED` | Invoice validated, but the payment file export to the bank integration failed | No (integration fix) |

- **Resolve or escalate** with a required note to the client (at least 10 characters), validated in the UI and again in the API.

## Tech stack

| Layer | Tools |
|---|---|
| Front end | React 18, TypeScript, Vite, CSS |
| Back end | Node.js, Express, TypeScript (REST API) |
| Tests | Vitest, React Testing Library, Supertest, Playwright |
| CI | GitHub Actions (type check, unit, API, component and end-to-end tests) |

## REST API

| Method | Path | Description |
|---|---|---|
| GET | `/api/summary` | Counts for the summary cards |
| GET | `/api/tickets?status=&priority=&q=` | Ticket list with filters and search |
| GET | `/api/tickets/:id` | Ticket with invoice and diagnosis; 404 if unknown |
| POST | `/api/tickets/:id/resolve` | Body `{ "note": "..." }`; 400 if the note is short, 409 if already resolved |
| POST | `/api/tickets/:id/escalate` | Same rules as resolve |
| POST | `/api/reset` | Restore seed data (used by end-to-end tests) |

## Project structure

```
server/   data.ts (seed data), rules.ts (three-way match, duplicates, SLA), app.ts (Express API), index.ts
src/      App.tsx, api.ts, components/ (SummaryBar, TicketList, TicketDetail), styles.css
tests/    unit/ (rules, API, components), e2e/ (Playwright user flows)
```

## Run it

```bash
npm install
npm run dev          # API on :3001, React dev server on http://localhost:5173
npm run build && npm start   # production build served by Express on http://localhost:3001
```

Or with Docker:

```bash
docker build -t ap-support-console . && docker run -p 3001:3001 ap-support-console
```

## Tests

```bash
npm run typecheck    # TypeScript, strict mode
npm test             # 20 unit, API and component tests (Vitest)
npx playwright install chromium
npm run test:e2e     # 3 end-to-end tests in a real browser
```

| Suite | Tests | Covers |
|---|---|---|
| Rules | 8 | Each finding, the 2% price tolerance boundary, SLA just at and just after the limit |
| API | 7 | Filters, search, summary, 404, 400 on a short note, 409 on a second resolve, escalate |
| Components | 5 | Ticket selection, filter changes, highlighted mismatch row, note validation, trimmed note |
| End to end | 3 | Diagnose and resolve a price hold; filter to a duplicate; reject a short note |

## Possible next steps

- Store tickets in a database (PostgreSQL) instead of memory.
- Add a Spring Boot version of the API.
- Add sign-in and role-based access (analyst vs lead).
