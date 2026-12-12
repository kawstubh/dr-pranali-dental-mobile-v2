import { expect, test } from "@playwright/test";

test("footer groups expand and collapse accessibly", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const platform = page.locator(".footer-column").filter({ has: page.getByRole("button", { name: /Platform/ }) });
  const button = platform.getByRole("button");
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(platform.getByRole("link", { name: "Patient Portal" })).toBeVisible();
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "false");
});

test("demo form reports missing Web3Forms key without pretending to submit", async ({ page }) => {
  await page.goto("/");
  await page.locator("#demo-name").fill("Test User");
  await page.locator("#demo-email").fill("test@example.com");
  await page.getByRole("button", { name: "Request a Demo" }).click();
  await expect(page.getByRole("status")).toContainText("not configured yet");
});

test("mobile action bar links to demo and WhatsApp", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".mobile-action-bar a").nth(0)).toHaveAttribute("href", "#demo");
  await expect(page.locator(".mobile-action-bar a").nth(1)).toHaveAttribute("href", /wa.me/);
});

test("keyboard can operate the role tabs", async ({ page }) => {
  await page.goto("/");
  const patient = page.getByRole("tab", { name: "Oralyn Patient" });
  await patient.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Doctor" })).toHaveAttribute("aria-selected", "true");
});
