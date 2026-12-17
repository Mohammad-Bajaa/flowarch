import { expect, test } from "@playwright/test";
import { createExample, serializeProject } from "../../src/domain/project";

let browserErrors: string[];
test.beforeEach(async ({ page }) => {
  browserErrors = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
  await page.goto("/sandbox");
  await expect(page.getByRole("status")).toHaveText("All changes saved");
});
test.afterEach(() => {
  expect(browserErrors).toEqual([]);
});

test("edits nodes, history, themes, library and panel layout without console errors", async ({
  page,
}) => {
  await expect(page.locator(".react-flow__node")).toHaveCount(6);
  await expect(page.locator(".react-flow__edge")).toHaveCount(5);
  await page.screenshot({ path: "test-results/editor-light.png" });
  await page.getByText("Order service", { exact: true }).click();
  await page.getByLabel("Label", { exact: true }).fill("Checkout service");
  await page.getByLabel("Label", { exact: true }).press("Enter");
  await expect(
    page.locator(".architecture-node strong", { hasText: "Checkout service" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Undo (" }).click();
  await expect(
    page.locator(".architecture-node strong", { hasText: "Order service" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Redo (" }).click();
  await page.getByText("Checkout service", { exact: true }).first().click();
  await page.getByLabel("Label", { exact: true }).fill("Cancelled edit");
  await page.getByLabel("Label", { exact: true }).press("Escape");
  await expect(page.getByLabel("Label", { exact: true })).toHaveValue(
    "Checkout service",
  );
  await page.getByLabel("Width", { exact: true }).fill("260");
  await page.getByLabel("Width", { exact: true }).press("Enter");
  const chosen = page.locator(".react-flow__node.selected");
  await expect(chosen).toHaveCSS("width", "260px");
  await page
    .getByLabel("Background color hex", { exact: true })
    .fill("#222233");
  await page.getByLabel("Background color hex", { exact: true }).press("Tab");
  await expect(chosen.locator(".architecture-node")).toHaveCSS(
    "background-color",
    "rgb(34, 34, 51)",
  );
  await page.getByRole("button", { name: "Duplicate", exact: true }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(7);
  await page.keyboard.press("Delete");
  await expect(page.locator(".react-flow__node")).toHaveCount(6);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({ path: "test-results/editor-dark.png" });
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.getByLabel("Search components").fill("docker");
  await page.getByTitle("Add Docker. Drag onto canvas to place.").click();
  await expect(page.locator(".react-flow__node")).toHaveCount(7);
  await page.getByLabel("Search components").fill("no-such-component");
  await expect(page.getByText("No components match")).toBeVisible();
  const handle = page.getByRole("separator", {
    name: "Resize component library",
  });
  await handle.focus();
  await page.keyboard.press("ArrowRight");
  await expect(handle).toHaveAttribute("aria-valuenow", "258");
  await page.getByRole("button", { name: /Timeline/ }).click();
  await expect(
    page.getByText(
      "Animation tracks, timing, and playback will be available in Phase 2.",
    ),
  ).toBeVisible();
});

test("supports dragging, connections, edge properties and deletion with undo", async ({
  page,
}) => {
  await page.getByRole("button", { name: "New project", exact: true }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(0);
  const canvas = page.locator(".react-flow__pane");
  await page
    .getByTitle("Add React. Drag onto canvas to place.")
    .dragTo(canvas, { targetPosition: { x: 190, y: 200 } });
  await expect(page.locator(".react-flow__node")).toHaveCount(1);
  await expect(page.getByLabel("X", { exact: true })).toHaveValue("200");
  await expect(page.getByLabel("Y", { exact: true })).toHaveValue("200");
  await page
    .getByTitle("Add Node.js. Drag onto canvas to place.")
    .dragTo(canvas, { targetPosition: { x: 490, y: 440 } });
  await expect(page.locator(".react-flow__node")).toHaveCount(2);
  await page.locator(".react-flow__node").first().locator("strong").click();
  await page.getByLabel("X", { exact: true }).fill("0");
  await page.getByLabel("X", { exact: true }).press("Enter");
  await page.getByLabel("Y", { exact: true }).fill("0");
  await page.getByLabel("Y", { exact: true }).press("Enter");
  await page.locator(".react-flow__node").nth(1).locator("strong").click();
  await page.getByLabel("X", { exact: true }).fill("400");
  await page.getByLabel("X", { exact: true }).press("Enter");
  await page.getByLabel("Y", { exact: true }).fill("0");
  await page.getByLabel("Y", { exact: true }).press("Enter");
  await page.getByRole("button", { name: "Fit to view" }).click();
  const source = page
    .locator(".react-flow__node")
    .nth(0)
    .locator('[data-handleid="right-source"]');
  const target = page
    .locator(".react-flow__node")
    .nth(1)
    .locator('[data-handleid="left-source"]');
  await source.hover();
  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) throw new Error("Connection ports are missing");
  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2,
    sourceBox.y + sourceBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    targetBox.x + targetBox.width / 2,
    targetBox.y + targetBox.height / 2,
    { steps: 15 },
  );
  await page.mouse.up();
  await expect(page.locator(".react-flow__edge")).toHaveCount(1);
  const edgePoint = await page
    .locator(".react-flow__edge-path")
    .evaluate((element) => {
      const path = element as SVGPathElement;
      const point = path.getPointAtLength(path.getTotalLength() / 2);
      return new DOMPoint(point.x, point.y)
        .matrixTransform(path.getScreenCTM()!)
        .toJSON() as { x: number; y: number };
    });
  await page.mouse.click(edgePoint.x, edgePoint.y);
  await page.getByLabel("Edge label").fill("HTTPS");
  await page.getByLabel("Edge label").press("Enter");
  await page.getByLabel("Edge type").selectOption("step");
  await page.getByLabel("Arrow direction").selectOption("both");
  await page.getByLabel("Edge width").fill("3");
  await page.getByLabel("Edge width").press("Enter");
  await expect(page.locator(".react-flow__edge-path")).toHaveCSS(
    "stroke-width",
    "3px",
  );
  await expect(page.locator(".react-flow__edge-text")).toHaveText("HTTPS");
  const node = page.locator(".react-flow__node").first();
  const bounds = await node.boundingBox();
  if (!bounds) throw new Error("Node is missing");
  await page.mouse.move(bounds.x + 60, bounds.y + 55);
  await page.mouse.down();
  await page.mouse.move(bounds.x + 100, bounds.y + 115, { steps: 8 });
  await page.mouse.up();
  await page.getByRole("button", { name: "Undo (" }).click();
  const restored = await node.boundingBox();
  expect(restored?.x).toBeCloseTo(bounds.x, 0);
  expect(restored?.y).toBeCloseTo(bounds.y, 0);
  await page.keyboard.press("Control+a");
  await page.keyboard.press("Delete");
  await expect(page.locator(".react-flow__node")).toHaveCount(0);
  await expect(page.locator(".react-flow__edge")).toHaveCount(0);
  await page.keyboard.press("Control+z");
  await expect(page.locator(".react-flow__node")).toHaveCount(2);
  await expect(page.locator(".react-flow__edge")).toHaveCount(1);
});

test("keeps the active document available when local storage fails", async ({
  page,
}) => {
  await page.evaluate(() => {
    IDBDatabase.prototype.transaction = () => {
      throw new DOMException("Storage unavailable", "QuotaExceededError");
    };
  });
  await page.getByRole("button", { name: "New project", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Save failed");
  await expect(page.getByRole("alert")).toContainText("Could not save locally");
  await expect(page.getByLabel("Project name")).toHaveValue(
    "Commerce platform",
  );
  await expect(page.locator(".react-flow__node")).toHaveCount(6);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  expect((await download).suggestedFilename()).toBe(
    "commerce-platform.flowarch.json",
  );
});

test("persists, reopens, exports and validates imported projects", async ({
  page,
}) => {
  await page.getByLabel("Project name").fill("My architecture");
  await page.getByLabel("Project name").press("Enter");
  await expect(page.getByRole("status")).toHaveText("All changes saved");
  await page.reload();
  await expect(page.getByLabel("Project name")).toHaveValue("My architecture");
  await expect(page.locator(".react-flow__node")).toHaveCount(6);
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("my-architecture.flowarch.json");
  const stream = await download.createReadStream();
  let exported = "";
  for await (const chunk of stream!) exported += chunk.toString();
  expect(JSON.parse(exported).nodes).toHaveLength(6);
  await page.getByLabel("Import project file").setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{bad"),
  });
  await expect(page.getByRole("alert")).toContainText("not valid JSON");
  await expect(page.locator(".react-flow__node")).toHaveCount(6);
  await page.getByRole("button", { name: "Dismiss message" }).click();
  await page.getByRole("button", { name: "New project", exact: true }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(0);
  await page.getByRole("button", { name: "Open", exact: true }).click();
  await page.getByRole("button", { name: /My architecture/ }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(6);
  const project = createExample();
  project.name = "Imported architecture";
  await page.getByLabel("Import project file").setInputFiles({
    name: "valid.json",
    mimeType: "application/json",
    buffer: Buffer.from(serializeProject(project)),
  });
  await expect(page.getByLabel("Project name")).toHaveValue(
    "Imported architecture",
  );
  await expect(page.getByRole("status")).toHaveText("All changes saved");
  await page.reload();
  await expect(page.getByLabel("Project name")).toHaveValue(
    "Imported architecture",
  );
});
