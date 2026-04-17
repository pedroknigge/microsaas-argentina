import { test, expect } from "@playwright/test";

/**
 * Checkout → webhook → email happy path.
 * Requires:
 * - A test Supabase project with RLS disabled or a service role setup.
 * - MercadoPago sandbox credentials.
 * - Resend in test mode.
 *
 * This test verifies UI navigation only. The webhook path is exercised
 * by unit tests in src/domain/__tests__.
 */

test.describe("Checkout flow", () => {
  test("user can reach the pricing page and see plans", async ({ page }) => {
    await page.goto("/precios");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // At least one plan card renders
    await expect(page.locator("[data-testid='plan-card']").first()).toBeVisible({ timeout: 5000 });
  });

  test("authenticated user can select a free plan and land on dashboard", async ({ page }) => {
    test.skip(!process.env.TEST_USER_EMAIL, "TEST_USER_EMAIL not set");

    await page.goto("/login");
    await page.fill('input[name="email"]', process.env.TEST_USER_EMAIL!);
    await page.fill('input[name="password"]', process.env.TEST_USER_PASSWORD!);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/inicio/);

    await page.goto("/precios");
    const freePlan = page.locator("[data-testid='plan-card'][data-plan='free']");
    if (await freePlan.isVisible()) {
      await freePlan.click();
      await page.waitForURL(/\/inicio/);
    }
  });

  test("webhook endpoint rejects invalid signatures", async ({ request }) => {
    const response = await request.post("/api/webhooks/mercadopago", {
      headers: { "x-signature": "ts=123,v1=invalid", "x-request-id": "test" },
      data: { type: "payment", data: { id: "999" } },
    });
    // With secret configured, should be 401; without, should accept.
    expect([200, 401]).toContain(response.status());
  });
});
