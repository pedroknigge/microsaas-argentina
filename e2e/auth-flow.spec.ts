import { test, expect } from "@playwright/test";

test.describe("Auth Flow", () => {
  test("landing page loads", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("text=MiSaaS")).toBeVisible();
  });

  test("login page renders form", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("input[name=email]")).toBeVisible();
    await expect(page.locator("input[name=password]")).toBeVisible();
  });

  test("registration page renders form", async ({ page }) => {
    await page.goto("/registro");
    await expect(page.locator("input[name=fullName]")).toBeVisible();
    await expect(page.locator("input[name=email]")).toBeVisible();
    await expect(page.locator("input[name=password]")).toBeVisible();
  });

  test("pricing page shows plans", async ({ page }) => {
    await page.goto("/precios");
    await expect(page.locator("h1")).toBeVisible();
  });

  test("protected routes redirect to login", async ({ page }) => {
    await page.goto("/inicio");
    await expect(page).toHaveURL(/login/);
  });

  test("reset password page loads", async ({ page }) => {
    await page.goto("/reset-password");
    await expect(page.locator("input[name=email]")).toBeVisible();
  });

  test("landing page shows FAQ section", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=FAQ").or(page.locator("text=Preguntas")).first()).toBeVisible();
  });

  test("landing page shows testimonials section", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.locator("text=Testimonios").or(page.locator("[data-testid=testimonials]")).first()
    ).toBeVisible();
  });

  test("pricing page shows plan cards", async ({ page }) => {
    await page.goto("/precios");
    // At least one plan card should be visible
    const cards = page
      .locator("[data-testid=plan-card]")
      .or(page.locator(".plan-card"))
      .or(page.locator("article"));
    await expect(cards.first()).toBeVisible();
  });

  test("login page has magic link tab", async ({ page }) => {
    await page.goto("/login");
    await expect(
      page
        .locator("text=Magic Link")
        .or(page.locator("text=magic link"))
        .or(page.locator("text=Link"))
        .first()
    ).toBeVisible();
  });

  test("verify email page loads", async ({ page }) => {
    await page.goto("/verificar-email");
    await expect(page.locator("h1, h2, p").first()).toBeVisible();
  });

  test("settings page redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/configuracion");
    await expect(page).toHaveURL(/login/);
  });

  test("admin routes redirect to login when not authenticated", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/login/);
  });
});
