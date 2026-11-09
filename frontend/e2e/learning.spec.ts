import { expect, test } from "@playwright/test";
import { ensureLesson, loginViaApi } from "./support/auth";

test.describe.configure({ mode: "serial" });

test.describe("learning flow", () => {
  test("generating a catalog topic opens the lesson and its interactive lab", async ({
    page,
    request,
  }) => {
    await loginViaApi(page, request);
    await page.goto("/explore");

    await page.getByLabel("Search topics").fill("Stacks");
    const topicCard = page
      .locator("article")
      .filter({ has: page.getByRole("heading", { name: "Stacks", exact: true }) });
    await expect(topicCard).toBeVisible();
    await topicCard.getByRole("button", { name: "Learn this topic" }).click();

    await expect(page).toHaveURL(/\/lessons\/\d+$/);
    await expect(page.getByRole("heading", { level: 1, name: "Stacks" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "What you'll be able to do" })).toBeVisible();

    // The lab module and its Three.js runtime load only when near the viewport.
    await expect(page.getByLabel("Loading interactive lab")).toHaveCount(0, { timeout: 30_000 });
    await expect(page.locator("canvas").first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("button", { name: "Push", exact: true }).first()).toBeVisible();
  });

  test("quiz answers are graded with explanations", async ({ page, request }) => {
    const session = await loginViaApi(page, request);
    const lessonId = await ensureLesson(request, session.tokens.access, { topic: "Bubble Sort" });
    await page.goto(`/lessons/${lessonId}`);

    const quiz = page.locator("#quiz");
    await quiz.scrollIntoViewIfNeeded();
    const questions = quiz.locator("fieldset");
    const total = await questions.count();
    expect(total).toBeGreaterThan(0);

    for (let index = 0; index < total; index += 1) {
      await questions.nth(index).locator('input[type="radio"]').first().check();
    }

    await quiz.getByRole("button", { name: "Submit answers" }).click();

    await expect(quiz.getByRole("button", { name: "Retake quiz" })).toBeVisible();
    await expect(quiz.getByText(/\d+ \/ \d+ correct/)).toBeVisible();
    await expect(quiz.getByText("Why:", { exact: false }).first()).toBeVisible();
  });

  test("the tutor answers a lesson-scoped question", async ({ page, request }) => {
    const session = await loginViaApi(page, request);
    const lessonId = await ensureLesson(request, session.tokens.access, {
      topic: "Projectile Motion",
      subjectSlug: "physics",
    });
    await page.goto(`/lessons/${lessonId}`);

    const question = "Why does vertical motion stay independent of horizontal motion?";
    await page.locator("#tutor").scrollIntoViewIfNeeded();
    await page.getByLabel("Ask the tutor a question").fill(question);
    await page.getByRole("button", { name: "Send question" }).click();

    const conversation = page.getByLabel("Tutor conversation");
    await expect(conversation).toContainText(question);
    await expect(conversation).toContainText(/horizontal|vertical|gravity|velocity/i, {
      timeout: 30_000,
    });
  });

  test("a saved lesson appears in the library and can be removed", async ({ page, request }) => {
    const session = await loginViaApi(page, request);
    const lessonId = await ensureLesson(request, session.tokens.access, { topic: "Queues" });
    await page.goto(`/lessons/${lessonId}`);

    const saveToggle = page.getByRole("button", { name: /^(Save lesson|Saved)$/ });
    await expect(saveToggle).toBeVisible();
    if ((await saveToggle.getAttribute("aria-pressed")) !== "true") {
      await saveToggle.click();
    }
    await expect(saveToggle).toHaveAttribute("aria-pressed", "true");

    await page.goto("/library");
    const savedLesson = page.getByRole("link", { name: "Open lesson: Queues" });
    await expect(savedLesson).toBeVisible();

    await savedLesson.hover();
    await page.getByRole("button", { name: "Remove Queues from your library" }).click();
    await expect(page.getByText(/Removed .*Queues.* from your library/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Open lesson: Queues" })).toHaveCount(0);
  });
});
