import { expect, test } from "@playwright/test";

test("logo and hero image load with natural dimensions", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => page.locator(".hero-preview img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect.poll(() => page.locator(".site-header .brand img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});

test("Assistant tab uses the local image and can show a fallback", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Oralyn Assistant" }).click();
  await expect.poll(() => page.locator(".role-media img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator(".role-media img")).toHaveAttribute("src", /assistant-mobile\.png/);
});

test("Assistant preview falls back cleanly when its local image fails", async ({ page }) => {
  await page.route("**/assets/assistant-mobile.png", (route) => route.abort());
  await page.goto("/");
  await page.getByRole("tab", { name: "Oralyn Assistant" }).click();
  await expect(page.locator(".media-fallback")).toBeVisible();
  await expect(page.locator(".media-fallback")).toContainText("Oralyn Assistant");
});
