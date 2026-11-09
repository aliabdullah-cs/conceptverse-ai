import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("public experience", () => {
  test("landing page presents the product and demo entry point", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: /Learn the idea/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Try the demo/i })).toBeVisible();
    await expect(page.getByRole("link", { name: "Start learning free" })).toBeVisible();
  });

  test("protected routes redirect anonymous visitors to login", async ({ page }) => {
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "Log in to continue" })).toBeVisible();
  });

  test("login page has no serious automated accessibility violations", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Log in to continue" })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical",
    );

    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  });
});
