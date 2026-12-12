import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("homepage has no serious or critical automated accessibility violations", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto("/");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const severe = results.violations.filter((item) => item.impact === "critical" || item.impact === "serious");
  expect(severe, JSON.stringify(severe.map((item) => ({ id: item.id, help: item.help, nodes: item.nodes.length })))).toEqual([]);
});

test("all public marketing routes have no serious or critical automated accessibility violations", async ({ page }) => {
  test.setTimeout(120_000);
  for (const route of ["/patient.html", "/doctor.html", "/assistant.html", "/founders.html"]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const severe = results.violations.filter((item) => item.impact === "critical" || item.impact === "serious");
    expect(severe, `${route}: ${JSON.stringify(severe.map((item) => ({ id: item.id, help: item.help, nodes: item.nodes.length })))}`).toEqual([]);
  }
});
