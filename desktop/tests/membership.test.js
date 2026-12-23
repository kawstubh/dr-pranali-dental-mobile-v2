import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const api = readFileSync(new URL("../src/api.js", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/main.jsx", import.meta.url), "utf8");

test("Doctor membership settings use server plans, entitlement and Standard Checkout", () => {
  assert.match(api, /membershipPlans: \(\) => request\("\/v1\/dental\/billing\/plans"\)/);
  assert.match(api, /membership: \(token\) => request\("\/v1\/dental\/billing\/membership"/);
  assert.match(api, /createMembershipOrder: \(token, plan_id\)/);
  assert.match(api, /verifyMembershipPayment: \(token, body\)/);
  assert.match(api, /cancelMembership: \(token\)/);
  assert.match(app, /function MembershipPanel\(\{ token \}\)/);
  assert.match(app, /loadRazorpayCheckout\(\)/);
  assert.match(app, /new window\.Razorpay\(/);
  assert.match(app, /razorpay_signature: response\.razorpay_signature/);
  assert.match(app, /window\.location\.assign\(url\)/);
  assert.match(app, /Razorpay's signed server webhook/);
  assert.match(app, /Cancel renewal/);
});
