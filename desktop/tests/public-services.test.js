import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cataloguePath = path.join(repositoryRoot, "shared", "dentalServices.ts");
const homePath = path.join(repositoryRoot, "desktop", "public", "patient", "home", "index.html");
const bookingPath = path.join(repositoryRoot, "desktop", "public", "patient", "booking", "index.html");

const catalogue = readFileSync(cataloguePath, "utf8");
const home = readFileSync(homePath, "utf8");
const booking = readFileSync(bookingPath, "utf8");
const services = [...catalogue.matchAll(
  /\{\s*id:\s*'([^']+)'\s*,\s*name:\s*'([^']+)'\s*,\s*description:\s*'([^']+)'\s*,\s*category:\s*'([^']+)'\s*,\s*icon:\s*'[^']+'\s*,\s*image:\s*'([^']+)'\s*\}/g,
)].map((match) => ({
  id: match[1],
  name: match[2],
  description: match[3],
  category: match[4],
  image: match[5],
}));

const escapeHtml = (value) => value
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#39;");

test("the public catalogue publishes all twenty services with compact, treatment-matched image cards", () => {
  assert.equal(services.length, 20);
  assert.equal(new Set(services.map((service) => service.id)).size, 20);
  assert.equal((home.match(/<article class="service-card">/g) || []).length, 20);
  assert.equal(home.split('<img src="/services/').length - 1, 20);
  assert.equal(home.split('loading="lazy"').length - 1, 20);
  assert.ok(home.includes(".service-media{height:188px"));
  assert.ok(home.includes(".service-media{height:148px;min-height:148px}"));
  assert.ok(home.includes("@media(max-width:700px){.service-grid{grid-template-columns:repeat(2"));
  assert.ok(home.includes("@media(max-width:380px){.service-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}"));

  for (const service of services) {
    const imagePath = "/services/" + service.image + ".jpg";
    const imageFile = path.join(repositoryRoot, "desktop", "public", "services", service.image + ".jpg");
    assert.ok(home.includes('src="' + imagePath + '"'), "Treatment image is missing from home page for " + service.id);
    assert.ok(existsSync(imageFile), "Treatment image asset is missing for " + service.id);
    assert.ok(home.includes(escapeHtml(service.name)), "Home page is missing " + service.name);
    assert.ok(home.includes("/patient/booking/?service=" + service.id), "Service link is missing for " + service.id);
    assert.ok(booking.includes('<option value="' + escapeHtml(service.name) + '">'), "Booking option is missing for " + service.name);
    assert.ok(booking.includes('"' + service.id + '":"' + service.name + '"'), "Booking preselection is missing for " + service.id);
  }
});

test("public service pages remain account-free and patient AI-free", () => {
  for (const page of [home, booking]) {
    assert.doesNotMatch(page, /patient\/(?:login|signup|register)|supabase.*auth|intelligence_request\s*:\s*true/i);
    assert.match(page, /No patient account|No account/i);
  }
  assert.match(booking, /intelligence_request:\s*false/);
  assert.match(booking, /new URLSearchParams\(window\.location\.search\)/);
  assert.match(booking, /Other dental concern/);
});


test("guest booking exposes required and future IST validation", () => {
  assert.match(booking, /<form id="booking">/);
  assert.match(booking, /name="name"[^>]*required/);
  assert.match(booking, /name="phone"[^>]*required/);
  assert.match(booking, /name="treatment_type"[^>]*required/);
  assert.match(booking, /id="date" type="date" required/);
  assert.match(booking, /id="time" required/);
  assert.match(booking, /dateInput\.min = localToday/);
  assert.match(booking, /dateInput\.setAttribute\("min", localToday\)/);
  assert.match(booking, /startsAt <= new Date\(\)/);
  assert.match(booking, /form\.addEventListener\("invalid"/);
  assert.match(booking, /Please complete all required fields/);
  assert.match(booking, /Please choose a future date and time\./);
  assert.doesNotMatch(booking, /min="2026-11-13"/);
});
