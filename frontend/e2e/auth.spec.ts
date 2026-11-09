import { expect, test } from "@playwright/test";
import { loginThroughUi } from "./support/auth";

test.describe("authentication", () => {
  test("the login form reaches the dashboard", async ({ page }) => {
    await loginThroughUi(page);

    await expect(page.getByRole("heading", { name: "Continue learning" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Open account menu" })).toBeVisible();
  });

  test("sign out clears the local session and revokes the refresh token", async ({
    page,
    request,
  }) => {
    await loginThroughUi(page);

    const refresh = await page.evaluate(() => window.localStorage.getItem("cv_refresh"));
    expect(refresh).toBeTruthy();

    await page.getByRole("button", { name: "Open account menu" }).click();
    const logoutResponse = page.waitForResponse(
      (response) =>
        response.url().includes("/api/auth/logout/") && response.request().method() === "POST",
    );
    await page.getByRole("menuitem", { name: "Sign out" }).click();

    expect((await logoutResponse).status()).toBe(204);
    await expect(page).toHaveURL(/\/login$/);

    const session = await page.evaluate(() => ({
      access: window.localStorage.getItem("cv_access"),
      refresh: window.localStorage.getItem("cv_refresh"),
      user: window.localStorage.getItem("cv_user"),
    }));
    expect(session).toEqual({ access: null, refresh: null, user: null });

    const refreshResponse = await request.post("/api/auth/refresh/", {
      data: { refresh },
    });
    expect(refreshResponse.status()).toBe(401);
  });
});
