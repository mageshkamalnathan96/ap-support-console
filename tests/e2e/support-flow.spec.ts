import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page, request }) => {
  await request.post("/api/reset");
  await page.goto("/");
});

test("support analyst diagnoses and resolves a price-hold ticket", async ({ page }) => {
  await expect(page.getByTestId("stat-Resolved")).toHaveText("1");
  await page.getByRole("button", { name: /T-101/ }).click();
  await expect(page.getByRole("heading", { name: /T-101/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Copy paper/ })).toContainText("Price above tolerance");
  await expect(page.getByText("PRICE_VARIANCE", { exact: true })).toBeVisible();

  await page.getByLabel("Note to client").fill("Buyer approved the PO price change; invoice released.");
  await page.getByRole("button", { name: "Resolve", exact: true }).click();
  await expect(page.getByText(/Resolved:/)).toBeVisible();
  await expect(page.getByTestId("stat-Resolved")).toHaveText("2");
});

test("filters find the duplicate-invoice ticket and show it cannot be released", async ({ page }) => {
  await page.getByLabel("Priority").selectOption("P1");
  await page.getByLabel("Search tickets").fill("trillium");
  await expect(page.getByRole("button", { name: /T-\d+/ })).toHaveCount(1);
  await page.getByRole("button", { name: /T-105/ }).click();
  await expect(page.getByText("DUPLICATE", { exact: true })).toBeVisible();
});

test("a short note is rejected before it reaches the API", async ({ page }) => {
  await page.getByRole("button", { name: /T-104/ }).click();
  await page.getByLabel("Note to client").fill("ok");
  await page.getByRole("button", { name: "Escalate to developers" }).click();
  await expect(page.getByRole("alert")).toContainText("at least 10 characters");
});
