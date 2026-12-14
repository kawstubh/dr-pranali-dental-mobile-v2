import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "temporary-sites", "oralyn");
const appOrigin = "https://oralyn-web-portal-spa.onrender.com";
const home = readFileSync(resolve(root, "index.html"), "utf8");
const doctor = readFileSync(resolve(root, "doctor", "index.html"), "utf8");
const assistant = readFileSync(resolve(root, "assistant", "index.html"), "utf8");
const patient = readFileSync(resolve(root, "patient", "index.html"), "utf8");

assert.ok(home.includes(`href="${appOrigin}/"`), "homepage must link to the real Doctor sign-in");
assert.ok(home.includes(`href="${appOrigin}/assistant/"`), "homepage must link to the real Assistant sign-in");
assert.ok(home.includes("Doctor Sign In"), "homepage sign-in action must identify the Doctor portal");
assert.ok(home.includes("Open Doctor Workspace"), "Doctor workspace card must open the live app");
assert.ok(home.includes("Open Assistant Workspace"), "Assistant workspace card must open the live app");
assert.ok(doctor.includes(`href="${appOrigin}/"`) && doctor.includes("Doctor Sign In"), "Doctor overview must expose a live Doctor sign-in");
assert.ok(doctor.includes("clinic-issued Doctor email and password"), "Doctor overview must explain clinic-issued credentials");
assert.ok(assistant.includes(`href="${appOrigin}/assistant/"`) && assistant.includes("Assistant Sign In"), "Assistant overview must expose a live Assistant sign-in");
assert.ok(assistant.includes("clinic owner or administrator creates your Assistant login"), "Assistant overview must explain account provisioning");
assert.ok(!patient.includes(appOrigin), "Patient experience must remain separate from authenticated staff portals");

console.log("PASS: homepage Doctor sign-in opens the live Oralyn app");
console.log("PASS: homepage Assistant sign-in opens the live Assistant route");
console.log("PASS: Doctor overview exposes a direct Doctor sign-in");
console.log("PASS: Assistant overview exposes a direct Assistant sign-in");
console.log("PASS: Patient page remains account-free");
