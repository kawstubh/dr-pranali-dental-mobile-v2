import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const output = resolve(process.cwd(), "../../specs/001-oralyn-website-audit/verification/new");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
const httpErrors = [];
const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
page.on("pageerror", (error) => errors.push(error.message));
page.on("response", (response) => { if (response.status() >= 400) httpErrors.push({ status: response.status(), url: response.url() }); });
await page.goto("http://127.0.0.1:3100", { waitUntil: "networkidle" });
await page.locator(".site-footer").scrollIntoViewIfNeeded();
await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => null))));
await page.evaluate(() => window.scrollTo(0, 0));
const desktop = await page.evaluate(() => ({
  width: document.documentElement.clientWidth,
  scrollWidth: document.documentElement.scrollWidth,
  height: document.documentElement.scrollHeight,
  images: [...document.images].map((image) => ({ src: image.getAttribute("src"), loaded: image.complete && image.naturalWidth > 0 })),
  preview: (() => { const frame = document.querySelector(".role-media")?.getBoundingClientRect(); const image = document.querySelector(".role-media img")?.getBoundingClientRect(); return frame && image ? { frameWidth: frame.width, imageWidth: image.width, imageHeight: image.height, ratio: image.height / image.width } : null; })(),
}));
await page.screenshot({ path: resolve(output, "homepage-desktop-1366.png"), fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.reload({ waitUntil: "networkidle" });
await page.locator(".site-footer").scrollIntoViewIfNeeded();
await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => null))));
await page.evaluate(() => window.scrollTo(0, 0));
const mobile = await page.evaluate(() => ({
  width: document.documentElement.clientWidth,
  scrollWidth: document.documentElement.scrollWidth,
  height: document.documentElement.scrollHeight,
  viewportHeight: innerHeight,
  images: [...document.images].map((image) => ({ src: image.getAttribute("src"), loaded: image.complete && image.naturalWidth > 0 })),
  preview: (() => { const frame = document.querySelector(".role-media")?.getBoundingClientRect(); const image = document.querySelector(".role-media img")?.getBoundingClientRect(); return frame && image ? { frameWidth: frame.width, imageWidth: image.width, imageHeight: image.height, ratio: image.height / image.width } : null; })(),
}));
await page.screenshot({ path: resolve(output, "homepage-mobile-390.png"), fullPage: true });
console.log(JSON.stringify({ desktop, mobile, errors, httpErrors }, null, 2));
await browser.close();
