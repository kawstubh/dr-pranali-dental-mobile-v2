import { expect, test } from "@playwright/test";

test("homepage in-page links resolve to a real anchor", async ({ page }) => {
  await page.goto("/");
  const missing = await page.locator('a[href^="#"]').evaluateAll((links) => links
    .map((link) => link.getAttribute("href") ?? "")
    .filter((href) => href.length > 1 && !document.getElementById(href.slice(1))));
  expect(missing).toEqual([]);
});

test("static founders navigation does not trigger a broken App Router prefetch", async ({ page }) => {
  const failedPrefetches: string[] = [];
  page.on("response", (response) => {
    if (response.status() >= 400 && response.url().includes("__next._tree.txt")) failedPrefetches.push(response.url());
  });
  await page.goto("/");
  await page.locator('a[href="/founders.html"]').first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Built around better-connected dental care." })).toBeVisible();
  expect(failedPrefetches).toEqual([]);
});

test("portal handoffs and contact email remain the approved destinations", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Patient" }).click();
  await expect(page.getByRole("link", { name: "Open Patient Portal" })).toHaveAttribute("href", "https://oralyn-patient-web.onrender.com/");
  await page.getByRole("tab", { name: "Doctor" }).click();
  await expect(page.getByRole("link", { name: "Open Doctor Portal" })).toHaveAttribute("href", "https://oralyn-doctor-web.onrender.com/");
  await page.getByRole("tab", { name: "Oralyn Assistant" }).click();
  await expect(page.getByRole("link", { name: "Open Assistant Portal" })).toHaveAttribute("href", "https://oralyn-web-portal-spa.onrender.com/assistant/");
  const mailtoLinks = await page.locator('a[href^="mailto:"]').evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
  expect(mailtoLinks.some((href) => href.includes("cuescene.studio@outlook.com"))).toBe(false);
});
