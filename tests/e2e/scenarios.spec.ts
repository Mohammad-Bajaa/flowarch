import { expect, test } from "@playwright/test";
import { scenarios } from "../../src/features/scenarios/catalog";

let errors: string[];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
});
test.afterEach(() => expect(errors).toEqual([]));

test("home presents 20 scenarios with search, category, level and empty-state filters", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /See how modern/ }),
  ).toBeVisible();
  await expect(page.locator(".scenario-card")).toHaveCount(20);
  expect(
    await page.evaluate(async () =>
      (await indexedDB.databases()).some((db) => db.name === "flowarch"),
    ),
  ).toBe(false);
  await page.screenshot({ path: "test-results/scenario-gallery-top.png" });
  await page.screenshot({
    path: "test-results/scenario-gallery.png",
    fullPage: true,
  });
  await page.getByLabel("Search scenarios").fill("Redis");
  await expect(page.getByRole("status")).not.toContainText("20 scenarios");
  await expect(page.locator(".scenario-card")).not.toHaveCount(0);
  await page.getByRole("button", { name: "Clear search" }).click();
  await page
    .getByRole("button", { name: "Reliability & operations", exact: true })
    .click();
  await expect(page.locator(".scenario-card")).toHaveCount(4);
  await page.getByLabel("Difficulty", { exact: true }).selectOption("Advanced");
  await expect(page.locator(".scenario-card")).toHaveCount(2);
  await page.getByLabel("Search scenarios").fill("not-a-real-pattern");
  await expect(
    page.getByRole("heading", { name: "No matching scenarios" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.locator(".scenario-card")).toHaveCount(20);
  await page.getByLabel("Sort scenarios").selectOption("A–Z");
  const titles = await page.locator(".scenario-card h3").allTextContents();
  expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)));
});

test("player animates deterministic packets, pauses, scrubs, changes paths and replays", async ({
  page,
}) => {
  await page.goto("/scenarios/cache-aside");
  await expect(page.locator(".scene-node")).toHaveCount(4);
  await expect(page.locator(".current-step h2")).toHaveText(
    "Request product details",
  );
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.locator(".data-packet")).toHaveCount(1);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const pausedTime = await page.getByLabel("Timeline position").inputValue();
  await page.screenshot({ path: "test-results/scenario-player.png" });
  expect(await page.getByLabel("Timeline position").inputValue()).toBe(
    pausedTime,
  );
  await page.getByRole("button", { name: "Next step", exact: true }).click();
  await expect(page.locator(".current-step h2")).toHaveText(
    "Look in the cache",
  );
  await page
    .getByRole("button", { name: "Previous step", exact: true })
    .click();
  await expect(page.locator(".current-step h2")).toHaveText(
    "Request product details",
  );
  await page.getByLabel("Playback speed").selectOption("2");
  await page.getByLabel("Timeline position").fill("6500");
  await expect(page.locator(".current-step h2")).toHaveText(
    "Read the database",
  );
  await page.getByLabel("Scenario path").selectOption("hit");
  await expect(page).toHaveURL(/path=hit/);
  await expect(page.getByLabel("Timeline position")).toHaveValue("0");
  await page.locator(".step-list button").nth(2).click();
  await expect(page.locator(".current-step h2")).toHaveText(
    "Return directly from Redis",
  );
  await expect(
    page.locator('.react-flow__edge[data-id="cache"] .react-flow__edge-path'),
  ).toHaveAttribute("marker-start", /url/);
  await page.getByLabel("Timeline position").fill("8000");
  await expect(
    page.getByRole("button", { name: "Replay", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Replay", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Restart scenario" }).click();
  await expect(page.getByLabel("Timeline position")).toHaveValue("0");
  await page.goBack();
  await expect(page.getByLabel("Scenario path")).toHaveValue("miss");
});

test("all scenario routes render their own graphs and can be stepped to completion", async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const scenario of scenarios) {
    await page.goto(`/scenarios/${scenario.id}`);
    await expect(
      page.getByRole("heading", { name: scenario.title, exact: true }),
    ).toBeVisible();
    await expect(page.locator(".scene-node")).toHaveCount(
      scenario.project.nodes.length,
    );
    await expect(page.locator(".react-flow__edge")).toHaveCount(
      scenario.project.edges.length,
    );
    await page
      .getByLabel("Timeline position")
      .fill(
        String(
          scenario.variants[0].steps.reduce(
            (sum, step) => sum + step.durationMs,
            0,
          ),
        ),
      );
    await expect(
      page.getByRole("button", { name: "Replay", exact: true }),
    ).toBeVisible();
  }
});

test("Sandbox projects survive gallery navigation and template copies stay independent", async ({
  page,
}) => {
  await page.goto("/sandbox");
  await expect(page.getByRole("status")).toHaveText("All changes saved");
  await page.getByLabel("Project name").fill("My original architecture");
  await page.getByLabel("Project name").press("Enter");
  await page.getByRole("button", { name: "Scenarios", exact: true }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/scenarios/cache-aside");
  await page.getByRole("link", { name: "Customize in Sandbox" }).click();
  await expect(page.getByLabel("Project name")).toHaveValue(
    "The shortcut to a faster response — custom",
  );
  await expect(page.locator(".react-flow__node")).toHaveCount(4);
  await expect(page.getByRole("status")).toHaveText("All changes saved");
  await page.getByRole("button", { name: "Open", exact: true }).click();
  await page.getByRole("button", { name: /My original architecture/ }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(6);
  await page.getByTitle("Add React. Drag onto canvas to place.").click();
  await expect(page.locator(".react-flow__node")).toHaveCount(7);
  // Browser history navigation also flushes the pending debounce.
  await page.goBack();
  await page.goForward();
  await expect(page.locator(".react-flow__node")).toHaveCount(7);
  await expect(page.getByRole("status")).toHaveText("All changes saved");
  await page.reload();
  await expect(page.getByLabel("Project name")).toHaveValue(
    "My original architecture",
  );
  await expect(page.locator(".react-flow__node")).toHaveCount(7);
});

test("gallery is responsive, theme persists, and invalid links have a recovery path", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".scenario-card")).toHaveCount(20);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({
    path: "test-results/scenario-mobile.png",
    fullPage: true,
  });
  await page.goto("/scenarios/circuit-breaker");
  await expect(page.locator(".scene-node")).toHaveCount(4);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.goto("/scenarios/not-real");
  await expect(
    page.getByRole("heading", { name: "This page isn't on the map." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to scenarios" }).click();
  await expect(page.locator(".scenario-card")).toHaveCount(20);
  await page.setViewportSize({ width: 320, height: 740 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
