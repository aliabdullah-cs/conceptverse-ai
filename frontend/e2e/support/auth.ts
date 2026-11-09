import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const DEMO_EMAIL = process.env.E2E_EMAIL ?? "demo@conceptverse.ai";
export const DEMO_PASSWORD = process.env.E2E_PASSWORD ?? "conceptverse123";

interface AuthPayload {
  user: {
    id: number;
    email: string;
    display_name: string;
    initials: string;
  };
  tokens: {
    access: string;
    refresh: string;
  };
}

/**
 * Authenticates through the real API and seeds localStorage before the first
 * navigation. Used by flow tests that are not themselves testing the login UI.
 */
export async function loginViaApi(page: Page, request: APIRequestContext): Promise<AuthPayload> {
  const response = await request.post("/api/auth/login/", {
    data: { email: DEMO_EMAIL, password: DEMO_PASSWORD },
  });
  if (!response.ok()) {
    throw new Error(`API login failed (${response.status()}): ${await response.text()}`);
  }
  const payload = (await response.json()) as AuthPayload;

  await page.addInitScript(
    (session) => {
      window.localStorage.setItem("cv_access", session.access);
      window.localStorage.setItem("cv_refresh", session.refresh);
      window.localStorage.setItem("cv_user", JSON.stringify(session.user));
    },
    {
      access: payload.tokens.access,
      refresh: payload.tokens.refresh,
      user: payload.user,
    },
  );

  return payload;
}

export async function loginThroughUi(page: Page): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(DEMO_EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

export async function ensureLesson(
  request: APIRequestContext,
  accessToken: string,
  {
    topic,
    difficulty = "beginner",
    subjectSlug = "computer-science",
  }: { topic: string; difficulty?: string; subjectSlug?: string },
): Promise<number> {
  const response = await request.post("/api/lessons/generate/", {
    headers: { Authorization: `Bearer ${accessToken}` },
    data: { topic, difficulty, subject_slug: subjectSlug },
  });
  if (!response.ok()) {
    throw new Error(`Lesson generation failed (${response.status()}): ${await response.text()}`);
  }
  const lesson = (await response.json()) as { id: number };
  return lesson.id;
}
