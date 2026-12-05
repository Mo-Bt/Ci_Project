import { expect, test } from "@playwright/test";

const sectionIds = [
  "overview",
  "pipeline",
  "dataset",
  "pixel-lab",
  "preprocessing",
  "convolution",
  "architecture",
  "math-lab",
  "training",
  "experiments",
  "latent-space",
  "traversal",
  "interpolation",
  "classification",
  "classification-demo",
  "label-efficiency",
  "evaluation",
  "coverage",
  "code",
  "glossary",
];

test("renders all 20 sections without runtime errors or broken images", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Learning",
  );
  for (const id of sectionIds) {
    const section = page.locator(`#${id}`);
    await section.scrollIntoViewIfNeeded();
    await expect(section).toBeVisible();
  }
  await page.waitForTimeout(800);
  const broken = await page
    .locator("img")
    .evaluateAll((images) =>
      images
        .filter((image) => image.complete && image.naturalWidth === 0)
        .map((image) => image.getAttribute("src")),
    );
  expect(broken).toEqual([]);
  expect(errors).toEqual([]);
});

test("pipeline, labs, charts, and searches synchronize state", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#pipeline").scrollIntoViewIfNeeded();
  await page.getByRole("tab", { name: /Prepare/ }).click();
  await expect(page.locator(".pipeline-detail")).toContainText(
    "Builder unavailable",
  );

  await page.locator("#pixel-lab").scrollIntoViewIfNeeded();
  await page
    .locator("#pixel-lab input[type=file]")
    .setInputFiles("public/assets/samples/sussex-spaniel-2.webp");
  await expect(page.locator(".file-meta")).toContainText(
    "sussex-spaniel-2.webp",
  );
  await page
    .locator(".canvas-stack canvas")
    .click({ position: { x: 30, y: 30 } });
  await expect(page.locator(".coordinate-strip")).not.toContainText("x=32");
  await page
    .getByRole("group", { name: "Display channel" })
    .getByRole("button", { name: "G", exact: true })
    .click();
  await expect(
    page
      .getByRole("group", { name: "Display channel" })
      .getByRole("button", { name: "G", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");

  await page.locator("#preprocessing").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "NHWC · compare" }).click();
  await expect(page.locator(".preprocess-readouts")).toContainText(
    "[1, 64, 64, 3]",
  );
  await page.getByLabel("Preview horizontal flip").check({ force: true });

  await page.locator("#convolution").scrollIntoViewIfNeeded();
  await expect(page.locator(".conv-grid-panel").first()).toContainText(
    "Input · 8 × 8",
  );
  await page.getByRole("button", { name: /Output 1, 0/ }).click();
  await expect(page.locator(".conv-nav")).toContainText("output (1, 0)");
  const before = await page.locator(".operation-total strong").textContent();
  await page
    .locator("#convolution")
    .getByRole("button", { name: "Step forward" })
    .click();
  await expect(page.locator(".conv-nav")).toContainText("output (2, 0)");

  await page.locator("#math-lab").scrollIntoViewIfNeeded();
  await page.getByRole("tab", { name: "BCE, KL & β" }).click();
  await page
    .getByLabel("β", { exact: true })
    .evaluate((input: HTMLInputElement) => {
      input.value = "2";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  await expect(page.locator(".batch-total")).toBeVisible();

  await page.locator("#training").scrollIntoViewIfNeeded();
  await page
    .locator("#training")
    .getByRole("button", { name: /β = 0.5/ })
    .click();
  await expect(page.locator(".training-chart-panel h3")).toHaveText(
    "exp4_beta0.5",
  );

  await page.locator("#latent-space").scrollIntoViewIfNeeded();
  await expect(page.locator(".latent-scatter circle").first()).toBeVisible();
  const circles = await page.locator(".latent-scatter circle").count();
  await page.getByRole("button", { name: "partridge", exact: true }).click();
  expect(await page.locator(".latent-scatter circle").count()).toBeLessThan(
    circles,
  );

  await page.locator("#traversal").scrollIntoViewIfNeeded();
  const firstFrame = await page
    .locator("#traversal .sequence-image")
    .getAttribute("src");
  await page
    .locator("#traversal")
    .getByRole("button", { name: "Step forward" })
    .click();
  await expect(page.locator("#traversal .sequence-image")).not.toHaveAttribute(
    "src",
    firstFrame!,
  );

  await page.locator("#classification-demo").scrollIntoViewIfNeeded();
  await expect(
    page.locator("#classification-demo .decision-count"),
  ).toContainText("11");

  await page.locator("#label-efficiency").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "100% · 11,536" }).click();
  await expect(page.locator(".budget-value")).toContainText("100%");

  await page.locator("#code").scrollIntoViewIfNeeded();
  await page
    .getByRole("searchbox", { name: "Search code snippets" })
    .fill("reparameter");
  await expect(page.locator(".code-list .code-item")).toHaveCount(2);
  await page.locator(".code-item-head").first().click();
  await expect(page.locator(".code-item-body").first()).toBeVisible();

  await page.locator("#glossary").scrollIntoViewIfNeeded();
  await page
    .getByRole("searchbox", { name: "Search glossary" })
    .fill("silhouette");
  await expect(page.locator(".glossary-list button")).toHaveCount(0);
  await page.getByRole("searchbox", { name: "Search glossary" }).fill("macro");
  await expect(page.locator(".glossary-list button").first()).toBeVisible();
  expect(before).toBeTruthy();
});

test("mobile navigation and layout remain usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open chapter navigation" }).click();
  await expect(
    page.getByRole("dialog", { name: "Chapter navigation" }),
  ).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Evaluation & results/ })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("#evaluation")).toBeInViewport();
  await page.waitForTimeout(800);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
  await page.screenshot({ path: ".research/browser/mobile-evaluation.png" });
});

test("captures desktop visual inspection screenshots", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1200);
  await page.screenshot({ path: ".research/browser/desktop-hero.png" });
  await page.locator("#pixel-lab").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: ".research/browser/desktop-pixel-lab.png" });
  await page.locator("#latent-space").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({ path: ".research/browser/desktop-latent-space.png" });
});

test("command palette, reading preferences, and desktop sidebar work", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog", {
    name: "Search the research workspace",
  });
  await expect(palette).toBeVisible();
  await palette
    .getByRole("textbox", { name: "Search sections and glossary" })
    .fill("training explorer");
  await page.keyboard.press("Enter");
  await expect(palette).toHaveCount(0);
  await expect(page.locator("#training")).toBeInViewport();

  await page.getByRole("button", { name: "Adjust text size" }).click();
  await page.getByRole("button", { name: /Large Maximum clarity/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "large");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "large");

  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect(page.locator(".sidebar")).toHaveClass(/collapsed/);
  await page.getByRole("button", { name: "Expand sidebar" }).click();
  await expect(page.locator(".sidebar")).not.toHaveClass(/collapsed/);

  await page.keyboard.press("Control+k");
  await page
    .getByRole("textbox", { name: "Search sections and glossary" })
    .fill("KL Divergence");
  await page.keyboard.press("Enter");
  await expect(page.locator(".glossary-detail h3")).toHaveText("KL Divergence");
});

test("captures mobile hero and chapter navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForTimeout(700);
  await page.screenshot({ path: ".research/redesign/after-mobile-hero.png" });
  await page.getByRole("button", { name: "Open chapter navigation" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: ".research/redesign/after-mobile-drawer.png" });
});
