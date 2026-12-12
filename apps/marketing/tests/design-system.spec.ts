import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

test("marketing styles use one scoped token system without global catch-all selectors", async () => {
  const css = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8");
  expect(css).toMatch(/:root\s*\{/);
  expect((css.match(/--container:\s*1120px/g) ?? []).length).toBe(1);
  expect(css).not.toContain("[class*=");
  expect(css).not.toContain("fonts.googleapis.com");
  expect(css).toContain("prefers-reduced-motion");
  expect((css.match(/!important/g) ?? []).length).toBeLessThanOrEqual(2);
});
