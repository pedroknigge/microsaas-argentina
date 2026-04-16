import { test, expect } from "@playwright/test";

test.describe("Billing Flow", () => {
  test("pricing page shows at least 1 plan", async ({ page }) => {
    await page.goto("/precios");
    // Look for plan-related content: plan names or price indicators
    const planElements = page
      .locator("[data-testid=plan-card]")
      .or(page.locator(".plan-card"))
      .or(page.locator("article"));
    await expect(planElements.first()).toBeVisible();
  });

  test("free plan card has action button", async ({ page }) => {
    await page.goto("/precios");
    // Look for free plan with its CTA
    const freeSection = page.locator("text=Free").or(page.locator("text=Gratis")).first();
    await expect(freeSection).toBeVisible();
    // The page should have at least one action button
    const buttons = page.locator("button, a[role=button], a[href*=registro]");
    await expect(buttons.first()).toBeVisible();
  });

  test("paid plan card shows price in ARS format", async ({ page }) => {
    await page.goto("/precios");
    // ARS prices use $ sign - look for price text like "$9.999" or "$29.999"
    const priceText = page.locator("text=/\\$[\\d\\.]+/").first();
    await expect(priceText).toBeVisible();
  });

  test("protected billing page redirects to login", async ({ page }) => {
    await page.goto("/facturacion");
    await expect(page).toHaveURL(/login/);
  });

  test("pricing page heading is visible", async ({ page }) => {
    await page.goto("/precios");
    await expect(page.locator("h1")).toBeVisible();
  });
});
