import { expect, test } from "@playwright/test";

test("homepage has the six compact sections and expected content", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("main > section")).toHaveCount(6);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("tablist", { name: "Choose an Oralyn workspace" })).toBeVisible();
  await expect(page.getByRole("tab")).toHaveCount(3);
  await expect(page.locator(".capability-card")).toHaveCount(9);
  await expect(page.locator(".pricing-card")).toHaveCount(4);
  await expect(page.locator(".pricing-card .popular-badge")).toHaveText("Most Popular");
  await expect(page.locator(".pricing-card .plan-number")).toHaveText(["PLAN 01", "PLAN 02", "PLAN 03", "PLAN 04"]);
});

test("mobile layout has no horizontal document overflow and stays compact", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const metrics = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
    height: document.documentElement.scrollHeight,
    viewportHeight: window.innerHeight,
  }));
  expect(metrics.width).toBeLessThanOrEqual(metrics.viewport);
  expect(metrics.height / metrics.viewportHeight).toBeLessThanOrEqual(6);
  await expect(page.locator(".mobile-action-bar")).toBeVisible();
  await expect(page.locator(".mobile-action-bar").getByRole("link", { name: "Book Demo" })).toBeVisible();
});

test("role switcher updates the panel and keeps screenshot separate from copy", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Oralyn Assistant" }).click();
  await expect(page.getByRole("heading", { name: "Keep the clinic moving." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Assistant Portal" })).toHaveAttribute("href", "https://oralyn-web-portal-spa.onrender.com/assistant/");
  const copy = await page.locator(".role-copy").boundingBox();
  const media = await page.locator(".role-media").boundingBox();
  expect(copy && media && (copy.x + copy.width <= media.x || media.x + media.width <= copy.x || copy.y + copy.height <= media.y || media.y + media.height <= copy.y)).toBeTruthy();
});

test("pricing plans are unique and Plan 02 is the highlighted plan", async ({ page }) => {
  await page.goto("/");
  const names = await page.locator(".pricing-card h3").allTextContents();
  expect(names).toEqual(["Oralyn Solo", "Oralyn Clinic", "Oralyn Multi-Doctor", "Oralyn Multi-Clinic"]);
  await expect(page.locator(".pricing-card--popular h3")).toHaveText("Oralyn Clinic");
});

test("legacy .html routes are emitted and render their role heading", async ({ page }) => {
  for (const [path, heading] of [
    ["/patient.html", "Your clinic, closer and more connected."],
    ["/doctor.html", "A professional workspace for dental care."],
    ["/assistant.html", "Keep your clinic day moving."],
    ["/founders.html", "Built around better-connected dental care."],
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }
});

test("index.html, robots.txt and sitemap.xml are available in static export", async ({ page, request }) => {
  const index = await request.get("/index.html");
  const robots = await request.get("/robots.txt");
  const sitemap = await request.get("/sitemap.xml");
  expect(index.ok()).toBeTruthy();
  expect(robots.ok()).toBeTruthy();
  expect(sitemap.ok()).toBeTruthy();
  await page.goto("/index.html");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("hero actions remain visible above the fold on laptop and mobile", async ({ page }) => {
  for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    for (const name of ["Get Started", "Book a Demo"]) {
      const button = page.locator(".hero-actions").getByRole("link", { name, exact: true });
      await expect(button).toBeVisible();
      const box = await button.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height - 76);
    }
  }
});

test("mobile capability and pricing cards are horizontal swipe tracks", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const metrics = await page.evaluate(() => {
    const capabilityTrack = document.querySelector<HTMLElement>(".capability-track")!;
    const pricingTrack = document.querySelector<HTMLElement>(".pricing-track")!;
    const capabilityCard = capabilityTrack.querySelector<HTMLElement>(".capability-card")!;
    const pricingCard = pricingTrack.querySelector<HTMLElement>(".pricing-card")!;
    return {
      capabilityOverflow: getComputedStyle(capabilityTrack).overflowX,
      pricingOverflow: getComputedStyle(pricingTrack).overflowX,
      capabilityBasis: getComputedStyle(capabilityCard).flexBasis,
      pricingBasis: getComputedStyle(pricingCard).flexBasis,
      capabilitySnap: getComputedStyle(capabilityTrack).scrollSnapType,
      pricingSnap: getComputedStyle(pricingTrack).scrollSnapType,
      capabilityGap: getComputedStyle(capabilityTrack).columnGap,
      pricingGap: getComputedStyle(pricingTrack).columnGap,
      pricingPadding: getComputedStyle(pricingCard).padding,
    };
  });
  expect(metrics.capabilityOverflow).toBe("auto");
  expect(metrics.pricingOverflow).toBe("auto");
  expect(metrics.capabilityBasis).toBe("82%");
  expect(metrics.pricingBasis).toBe("82%");
  expect(metrics.capabilitySnap).toContain("x");
  expect(metrics.pricingSnap).toContain("x");
  expect(metrics.capabilityGap).toBe("16px");
  expect(metrics.pricingGap).toBe("16px");
  expect(metrics.pricingPadding).toBe("18px");
});

test("mobile safety content is presented in accessible collapsible disclosures", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".safety-layout")).toBeHidden();
  const summary = page.locator(".safety-disclosure summary").first();
  await expect(summary).toBeVisible();
  await summary.click();
  await expect(page.locator(".safety-disclosure details").first()).toHaveAttribute("open", "");
});
