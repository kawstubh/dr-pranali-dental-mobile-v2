import { expect, test } from "@playwright/test";

test("all required viewport widths have no document overflow", async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1366]) {
    await page.setViewportSize({ width, height: width < 640 ? 844 : 900 });
    await page.goto("/");
    const metrics = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
      viewportHeight: window.innerHeight,
    }));
    expect(metrics.document, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(metrics.viewport);
    if (width < 640) expect(metrics.height / metrics.viewportHeight, `page height at ${width}px`).toBeLessThanOrEqual(6);
  }
});

test("mobile hero headline and both primary actions fit within the first viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const headline = await page.getByRole("heading", { level: 1 }).boundingBox();
  const actions = await page.locator(".hero-actions").boundingBox();
  expect(headline).not.toBeNull();
  expect(actions).not.toBeNull();
  expect((actions?.y ?? 9999) + (actions?.height ?? 0)).toBeLessThan(844);
  expect(await page.locator(".hero-actions").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy();
});

test("mobile role tab panel stacks media below text without overlap", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const copy = await page.locator(".role-copy").boundingBox();
  const media = await page.locator(".role-media").boundingBox();
  expect(copy && media && copy.y + copy.height <= media.y).toBeTruthy();
});
