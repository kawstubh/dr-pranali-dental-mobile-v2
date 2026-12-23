const { spawn, execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");

const root = process.cwd();
const output = process.env.ORALYN_CAPTURE_OUTPUT ? path.resolve(process.env.ORALYN_CAPTURE_OUTPUT) : path.join(root, "evidence", "actual-desktop");
const chromePath = process.env.CHROME_BIN || (
  process.platform === "win32"
    ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
    : "google-chrome"
);
const port = Number(process.env.CDP_PORT || 19310);
const baseUrl = process.env.ORALYN_PREVIEW_URL || "http://127.0.0.1:4176";
const environment = process.env.ORALYN_ENVIRONMENT || "staging";
const apiBase = process.env.VITE_DENTAL_API_URL || "not-configured";
const commit = process.env.ORALYN_COMMIT_SHA || process.env.GITHUB_SHA || execFileSync("git", ["rev-parse", "HEAD"], { cwd: root }).toString().trim();
const profile = path.join(os.tmpdir(), "oralyn-capture-profile-" + process.pid);

fs.mkdirSync(output, { recursive: true });
const assetsDir = path.join(root, "dist", "assets");
const jsFile = fs.readdirSync(assetsDir).find((name) => name.endsWith(".js"));
if (!jsFile) throw new Error("Production JavaScript bundle was not found.");
const bundleHash = crypto.createHash("sha256").update(fs.readFileSync(path.join(assetsDir, jsFile))).digest("hex");

const chrome = spawn(chromePath, [
  "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
  "--remote-debugging-port=" + port, "--remote-allow-origins=*",
  "--disable-dev-shm-usage", "--user-data-dir=" + profile,
  "--window-size=1440,1000", baseUrl + "/doctor/dashboard",
], { stdio: "ignore", windowsHide: true });

let ws;
let sequence = 0;
const pending = new Map();
const runtimeErrors = [];
const bookingNetworkRequests = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(fn, timeoutMs = 30000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const value = await fn();
      if (value) return value;
    } catch {}
    await sleep(250);
  }
  let lastState = "unavailable";
  try {
    lastState = await evaluate("JSON.stringify({href: location.href, path: location.pathname, title: document.title, text: (document.body?.innerText || '').slice(0, 500)})");
  } catch (error) {
    lastState = String(error?.message || error);
  }
  throw new Error("Timed out waiting for " + baseUrl + "; browser state: " + lastState);
}

function send(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject(new Error("CDP timeout: " + method));
      }
    }, 15000);
  });
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text || "Browser evaluation failed");
  }
  return result.result && result.result.value;
}

async function verifyNoHorizontalOverflow(expectedWidth) {
  const layout = await evaluate(`(() => {
    const root = document.documentElement;
    const body = document.body;
    const viewportWidth = root.clientWidth;
    const rootScrollWidth = root.scrollWidth;
    const bodyScrollWidth = body ? body.scrollWidth : rootScrollWidth;
    return {
      viewportWidth,
      expectedViewportWidth: ${Number(expectedWidth)},
      rootScrollWidth,
      bodyScrollWidth,
      horizontalOverflow: Math.max(rootScrollWidth, bodyScrollWidth) > viewportWidth + 1,
    };
  })()`);
  if (!layout || !Number.isFinite(layout.viewportWidth) || layout.viewportWidth <= 0 || layout.horizontalOverflow) {
    throw new Error("Horizontal page overflow at " + expectedWidth + "px capture: " + JSON.stringify(layout));
  }
  return layout;
}

async function verifyNoVerticalOverflow(expectedHeight) {
  const layout = await evaluate(`(() => {
    const root = document.documentElement;
    const body = document.body;
    const viewportHeight = root.clientHeight;
    const rootScrollHeight = root.scrollHeight;
    const bodyScrollHeight = body ? body.scrollHeight : rootScrollHeight;
    return {
      viewportHeight,
      expectedViewportHeight: ${Number(expectedHeight)},
      rootScrollHeight,
      bodyScrollHeight,
      verticalOverflow: Math.max(rootScrollHeight, bodyScrollHeight) > viewportHeight + 1,
    };
  })()`);
  if (!layout || !Number.isFinite(layout.viewportHeight) || layout.viewportHeight <= 0 || layout.verticalOverflow) {
    throw new Error("Vertical page overflow at " + expectedHeight + "px capture: " + JSON.stringify(layout));
  }
  return layout;
}

async function capture(name, width, height, mobile = false) {
  await send("Emulation.setDeviceMetricsOverride", {
    width, height, deviceScaleFactor: 1, mobile,
  });
  await sleep(450);
  const layout = await verifyNoHorizontalOverflow(width);
  const vertical = name.startsWith("patient-booking-") ? await verifyNoVerticalOverflow(height) : null;
  console.log("[Oralyn layout]", JSON.stringify({ screenshot: name, ...layout, ...(vertical ? { vertical } : {}) }));
  const screenshot = await send("Page.captureScreenshot", {
    format: "png", captureBeyondViewport: false, fromSurface: true,
  });
  fs.writeFileSync(path.join(output, name), Buffer.from(screenshot.data, "base64"));
}

async function verifyFonts() {
  const result = await evaluate(`(async () => {
    const probe = document.createElement("span");
    probe.textContent = "Oralyn Display Font Probe";
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:fixed;left:-10000px;top:0;font-family:'Playfair Display',serif;font-size:32px;font-weight:600;white-space:nowrap;";
    document.body.appendChild(probe);
    const [bodyResponse, displayResponse] = await Promise.all([
      fetch("/fonts/PlusJakartaSans-Variable.ttf", { cache: "no-store" }),
      fetch("/fonts/PlayfairDisplay-Variable.ttf", { cache: "no-store" }),
    ]);
    const [bodyBytes, displayBytes] = await Promise.all([
      bodyResponse.arrayBuffer(),
      displayResponse.arrayBuffer(),
    ]);
    const [bodyFaces, displayFaces] = await Promise.all([
      document.fonts.load('400 16px "Plus Jakarta Sans"', probe.textContent),
      document.fonts.load('600 32px "Playfair Display"', probe.textContent),
    ]);
    await document.fonts.ready;
    const fontFaceRules = [...document.styleSheets].flatMap((sheet) => {
      try { return [...sheet.cssRules]; } catch { return []; }
    }).filter((rule) => rule.type === 5).map((rule) => ({
      family: String(rule.style.fontFamily || "").replaceAll('"', ""),
      weight: rule.style.fontWeight,
      src: rule.style.src,
    }));
    const faceRows = [...document.fonts].map((face) => ({
      family: face.family.replaceAll('"', ""),
      weight: face.weight,
      status: face.status,
    }));
    const result = {
      plusJakartaSans: bodyResponse.ok && bodyBytes.byteLength > 1000 && bodyFaces.length > 0,
      playfairDisplay: displayResponse.ok && displayBytes.byteLength > 1000 && displayFaces.length > 0,
      resources: {
        plusJakartaSans: { status: bodyResponse.status, contentType: bodyResponse.headers.get("content-type"), bytes: bodyBytes.byteLength },
        playfairDisplay: { status: displayResponse.status, contentType: displayResponse.headers.get("content-type"), bytes: displayBytes.byteLength },
      },
      matchingFaces: faceRows.filter((face) => face.family === "Playfair Display" || face.family === "Plus Jakarta Sans"),
      fontFaceRules: fontFaceRules.filter((face) => face.family === "Playfair Display" || face.family === "Plus Jakarta Sans"),
      probeFontFamily: getComputedStyle(probe).fontFamily,
    };
    probe.remove();
    return result;
  })()`);
  if (!result.plusJakartaSans || !result.playfairDisplay) {
    throw new Error("Bundled Oralyn fonts did not both load: " + JSON.stringify(result));
  }
  return { plusJakartaSans: true, playfairDisplay: true };
}

async function verifyPwa() {
  // A newly installed service worker may activate after the first document
  // load. Wait for activation, then reload once so the page is controlled.
  const active = await waitFor(() => evaluate(
    "(async () => { const registration = await navigator.serviceWorker?.getRegistration('/'); return Boolean(registration?.active && registration.active.state === 'activated'); })()"
  ), 30000).catch(() => false);
  if (!active) {
    throw new Error("Oralyn service worker did not reach the activated state.");
  }

  let controlled = await evaluate("Boolean(navigator.serviceWorker && navigator.serviceWorker.controller)");
  if (!controlled) {
    const currentUrl = await evaluate("location.href");
    // Page.reload can acknowledge before the new document has committed.
    // An explicit same-origin navigation gives CDP a fresh document/client.
    await send("Page.navigate", { url: currentUrl });
    controlled = await waitFor(() => evaluate(
      'document.readyState === "complete" && Boolean(navigator.serviceWorker && navigator.serviceWorker.controller)'
    ), 20000).catch(() => false);
  }
  if (!controlled) {
    throw new Error("Oralyn service worker activated but did not take control after a clean reload.");
  }

  const status = await evaluate("(async () => { const registration = await navigator.serviceWorker.getRegistration('/'); const names = await caches.keys(); const cacheNames = names.filter((name) => name.startsWith('oralyn-portal-shell-')); const cacheName = cacheNames[0]; const cache = cacheName ? await caches.open(cacheName) : null; const requests = cache ? await cache.keys() : []; const paths = requests.map((request) => new URL(request.url).pathname); const prefixes = ['/v1', '/auth/v1', '/rest/v1', '/storage/v1', '/functions/v1']; const forbidden = paths.filter((pathname) => prefixes.some((prefix) => pathname === prefix || pathname.startsWith(prefix + '/'))); return { supported: 'serviceWorker' in navigator, registered: Boolean(registration), active: registration?.active?.state === 'activated', controlled: Boolean(navigator.serviceWorker.controller), cachePresent: cacheNames.length === 1, cacheCount: cacheNames.length, cacheName, paths, forbidden }; })()");
  if (!status.supported || !status.registered || !status.active || !status.controlled || !status.cachePresent || status.cacheCount !== 1 || status.forbidden.length) {
    throw new Error("Oralyn PWA shell verification failed: " + JSON.stringify(status));
  }
  return status;
}

async function captureCurrent(expectedText, screenshotName) {
  await waitFor(() => evaluate('document.readyState === "complete"'));
  await waitFor(() => evaluate(
    "document.body && document.body.innerText.includes(" + JSON.stringify(expectedText) + ")"
  ));
  const fonts = await verifyFonts();
  const pwa = await verifyPwa();
  await capture(screenshotName + "-1440x1000.png", 1440, 1000);
  await capture(screenshotName + "-1280x800.png", 1280, 800);
  await capture(screenshotName + "-390x844.png", 390, 844, true);
  if (screenshotName === "patient-booking") {
    await capture("patient-booking-1366x768.png", 1366, 768);
    await capture("patient-booking-375x667.png", 375, 667, true);
  }
  return { ...fonts, pwa };
}

async function navigate(route, expectedText, screenshotName) {
  await send("Page.navigate", { url: baseUrl + route });
  return captureCurrent(expectedText, screenshotName);
}

async function verifyKeyboardFocus() {
  await evaluate("document.activeElement?.blur?.()");
  await send("Input.dispatchKeyEvent", {
    type: "keyDown", key: "Tab", code: "Tab",
    windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9,
  });
  await send("Input.dispatchKeyEvent", {
    type: "keyUp", key: "Tab", code: "Tab",
    windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9,
  });
  const state = await evaluate(`(() => {
    const active = document.activeElement;
    if (!active) return { focused: false };
    const style = getComputedStyle(active);
    const visibleIndicator =
      (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0 &&
        style.outlineColor !== "transparent") ||
      style.boxShadow !== "none";
    return {
      focused: active !== document.body && active !== document.documentElement,
      interactive: active.matches('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'),
      focusVisible: active.matches(":focus-visible"),
      visibleIndicator,
      tag: active.tagName.toLowerCase(),
      accessibleName: active.getAttribute("aria-label") ||
        (active.getAttribute("aria-labelledby") || "").split(/\s+/).map((id) =>
          document.getElementById(id)?.innerText || ""
        ).join(" ").trim() ||
        (active.labels ? [...active.labels].map((item) => item.innerText || item.textContent || "").join(" ").trim() : "") ||
        active.closest("label")?.innerText?.trim() ||
        (active.matches("a,button") ? (active.innerText || "").trim() : ""),
    };
  })()`);
  if (!state.focused || !state.interactive || !state.focusVisible || !state.visibleIndicator || !state.accessibleName) {
    throw new Error("Keyboard Tab did not reach an accessible interactive control with a visible focus indicator: " + JSON.stringify(state));
  }
  await evaluate("document.activeElement?.blur?.()");
  return state;
}

async function verifyReducedMotion() {
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  try {
    const state = await evaluate(`(() => {
      const card = document.querySelector(".oralyn-auth-card,.oralyn-reference-card");
      const signIn = document.querySelector(".oralyn-signin");
      const cardStyle = card ? getComputedStyle(card) : null;
      const signInStyle = signIn ? getComputedStyle(signIn) : null;
      return {
        preferenceHonored: matchMedia("(prefers-reduced-motion: reduce)").matches,
        cardFound: Boolean(card),
        signInFound: Boolean(signIn),
        cardAnimation: cardStyle?.animationName || null,
        signInTransition: signInStyle?.transitionProperty || null,
      };
    })()`);
    if (!state.preferenceHonored || !state.cardFound || !state.signInFound ||
        state.cardAnimation !== "none" || state.signInTransition !== "none") {
      throw new Error("Reduced-motion preference was not honored by the Doctor sign-in UI: " + JSON.stringify(state));
    }
    return state;
  } finally {
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
    });
  }
}

async function verifyPublicBookingForm() {
  const state = await evaluate(`(() => {
    const form = document.querySelector("#booking");
    const service = document.querySelector("#treatment-type");
    const date = document.querySelector("#date");
    const time = document.querySelector("#time");
    const todayParts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    const part = (type) => todayParts.find((item) => item.type === type)?.value || "";
    const today = part("year") + "-" + part("month") + "-" + part("day");
    return {
      requiredFields: ["name", "phone", "treatment_type", "date", "time"]
        .filter((name) => Boolean(form.elements.namedItem(name)?.required)),
      requiredLabelFields: ["name", "phone", "treatment_type", "date", "time"].map((name) => {
        const control = form.elements.namedItem(name);
        const labelText = control?.getAttribute("aria-label") ||
          (control?.labels ? [...control.labels].map((item) =>
            [...item.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE)
              .map((node) => node.textContent || "").join(" ").trim()
          ).filter(Boolean).join(" ") : "") ||
          control?.closest("label")?.innerText?.trim() || "";
        return { name, hasAssociatedLabel: Boolean(labelText), labelText };
      }),
      catalogueCount: [...service.options].filter((option) =>
        option.value && option.value !== "Other dental concern"
      ).length,
      otherCount: [...service.options].filter((option) =>
        option.value === "Other dental concern"
      ).length,
      minDate: date.min,
      expectedMinDate: today,
      timezoneNotice: document.body.innerText.includes("Asia/Kolkata"),
      accountFree: /No account or OTP (?:is )?required\./i.test(document.body.innerText),
      logoVisible: (() => {
        const logo = document.querySelector('header img[src="/oralyn-approved-master.png"]');
        const header = logo?.closest("header");
        const logoRect = logo?.getBoundingClientRect();
        const headerRect = header?.getBoundingClientRect();
        return Boolean(logo && logo.complete && logo.naturalWidth > 0 && logoRect && headerRect &&
          logoRect.width > 0 && logoRect.height > 0 &&
          logoRect.top >= Math.max(0, headerRect.top) - 1 &&
          logoRect.bottom <= headerRect.bottom + 1 &&
          logoRect.bottom <= document.documentElement.clientHeight + 1);
      })(),
      apiOrigin: document.querySelector('meta[name="oralyn-api-origin"]')?.content?.trim() || "",
    };
  })()`);
  const expectedApiOrigin = new URL(apiBase).origin;
  if (state.apiOrigin !== expectedApiOrigin) {
    throw new Error("Public booking API origin does not match the configured portal API: " + JSON.stringify({
      expectedApiOrigin,
      actualApiOrigin: state.apiOrigin,
    }));
  }
  if (state.requiredFields.length !== 5 || state.requiredLabelFields.length !== 5 ||
      state.requiredLabelFields.some((item) => !item.hasAssociatedLabel) ||
      state.catalogueCount !== 20 || state.otherCount !== 1 ||
      state.minDate !== state.expectedMinDate || !state.timezoneNotice || !state.accountFree || !state.logoVisible) {
    throw new Error("Public booking contract verification failed: " + JSON.stringify(state));
  }

  const empty = await evaluate(`(() => {
    let fetchCalls = 0;
    const originalFetch = window.fetch;
    window.fetch = (...args) => { fetchCalls += 1; return originalFetch(...args); };
    document.querySelector("#submit").click();
    window.fetch = originalFetch;
    const message = document.querySelector("#message");
    return { fetchCalls, visibleError: message.classList.contains("error"), text: message.textContent };
  })()`);
  if (empty.fetchCalls !== 0 || !empty.visibleError || !empty.text.includes("required fields")) {
    throw new Error("Empty guest booking did not show a safe validation message: " + JSON.stringify(empty));
  }

  const past = await evaluate(`(() => {
    const form = document.querySelector("#booking");
    const date = document.querySelector("#date");
    const time = document.querySelector("#time");
    form.elements.name.value = "Synthetic Browser Validation";
    form.elements.phone.value = "9876543210";
    form.elements.treatment_type.value = "Dental Check-up & Consultation";
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date(Date.now() - 86400000));
    const part = (type) => parts.find((item) => item.type === type)?.value || "";
    date.removeAttribute("min");
    date.value = part("year") + "-" + part("month") + "-" + part("day");
    date.setCustomValidity("");
    time.value = "10:00";
    let fetchCalls = 0;
    const originalFetch = window.fetch;
    window.fetch = (...args) => { fetchCalls += 1; return originalFetch(...args); };
    form.requestSubmit();
    window.fetch = originalFetch;
    const message = document.querySelector("#message");
    return { fetchCalls, visibleError: message.classList.contains("error"), text: message.textContent };
  })()`);
  if (past.fetchCalls !== 0 || !past.visibleError || !past.text.includes("future date and time")) {
    throw new Error("Past IST appointment was not blocked before network submission: " + JSON.stringify(past));
  }
  return { ...state, emptySubmit: empty, pastTimeSubmit: past };
}

async function submitSyntheticGuestBooking(seed) {
  const before = bookingNetworkRequests.length;
  const fillExpression = '(() => {'
    + 'const form = document.querySelector("#booking");'
    + 'const set = (element, value, prototype) => {'
    + 'const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;'
    + 'if (setter) setter.call(element, value); else element.value = value;'
    + 'element.dispatchEvent(new Event("input", { bubbles: true }));'
    + 'element.dispatchEvent(new Event("change", { bubbles: true }));'
    + '};'
    + 'set(form.elements.name, ' + JSON.stringify(seed.name) + ', HTMLInputElement.prototype);'
    + 'set(form.elements.phone, ' + JSON.stringify(seed.phone) + ', HTMLInputElement.prototype);'
    + 'set(form.elements.treatment_type, "Dental Check-up & Consultation", HTMLSelectElement.prototype);'
    + 'set(form.elements.date, ' + JSON.stringify(seed.date) + ', HTMLInputElement.prototype);'
    + 'set(form.elements.time, "10:00", HTMLSelectElement.prototype);'
    + 'const button = document.querySelector("#submit");'
    + 'const valid = form.checkValidity();'
    + 'if (!valid) return { valid, reason: form.elements.date.validationMessage || form.elements.phone.validationMessage || "form validation failed" };'
    + 'button.click();'
    + 'const disabledAfterFirstClick = button.disabled;'
    + 'button.click();'
    + 'return { valid, disabledAfterFirstClick, date: form.elements.date.value, time: form.elements.time.value };'
    + '})()';
  const filled = await evaluate(fillExpression);
  if (!filled.valid || !filled.disabledAfterFirstClick) {
    throw new Error("Synthetic guest booking form did not validate or disable during submission: " + JSON.stringify(filled));
  }
  await waitFor(() => evaluate('(() => { const node = document.querySelector("#message"); return Boolean(node && (node.classList.contains("success") || node.classList.contains("error"))); })()'), 30000);
  const initialRequests = bookingNetworkRequests.slice(before);
  const initialMessage = await evaluate('(() => ({ className: document.querySelector("#message")?.className || "", text: document.querySelector("#message")?.textContent || "" }))()');
  if (initialMessage.className.includes("error")) {
    throw new Error("Live portal rejected the synthetic booking before confirmation: " + JSON.stringify({
      message: initialMessage.text,
      requests: initialRequests.map((item) => ({ status: item.status, postData: item.postData })),
    }));
  }
  await waitFor(() => bookingNetworkRequests.length > before, 15000);
  await waitFor(() => bookingNetworkRequests.slice(before).some((item) => Number.isFinite(item.status)), 15000);
  const completedRequests = bookingNetworkRequests.slice(before);
  const requests = completedRequests;
  const message = await evaluate('(() => ({'
    + 'className: document.querySelector("#message")?.className || "",'
    + 'text: document.querySelector("#message")?.textContent || "",'
    + 'buttonDisabled: document.querySelector("#submit")?.disabled === true'
    + ' }))()');
  const request = requests[0];
  let payload = null;
  try { payload = JSON.parse(request?.postData || ""); } catch {}
  const expectedPayload = Boolean(payload &&
    payload.idempotency_key === seed.idempotencyKey &&
    payload.name === seed.name &&
    payload.phone === seed.phone &&
    payload.treatment_type === "Dental Check-up & Consultation" &&
    payload.intelligence_request === false &&
    payload.starts_at === seed.date + "T10:00:00+05:30");
  const successfulUi = message.className.includes("success") &&
    (/Reference: ORL-/.test(message.text) || /already received/i.test(message.text) || /request has been received/i.test(message.text));
  if (requests.length !== 1 || request.status !== 200 || !expectedPayload || !successfulUi || message.buttonDisabled) {
    throw new Error("Browser guest-booking acceptance failed: " + JSON.stringify({
      requestCount: requests.length,
      status: request?.status,
      payloadMatched: expectedPayload,
      ui: message,
    }));
  }
  return {
    passed: true,
    requestCount: requests.length,
    httpStatus: request.status,
    idempotencyKey: seed.idempotencyKey,
    syntheticPayloadVerified: true,
    duplicateClickBlocked: filled.disabledAfterFirstClick && requests.length === 1,
    confirmationVisible: true,
    confirmationText: message.text,
  };
}

async function captureAssistantAdminGate() {
  await send("Page.navigate", { url: baseUrl + "/assistant-admin/" });
  await waitFor(() => evaluate(
    'location.pathname === "/assistant-admin/" && document.body.innerText.includes("Sign in with your clinic-issued email and password")'
  ));
  const state = await evaluate('(() => ({ legacyRoutePreserved: location.pathname === "/assistant-admin/", doctorSignInVisible: document.body.innerText.includes("Sign in with your clinic-issued email and password"), assistantManagementFormVisible: Boolean(document.querySelector(".assistant-management-form")) }))()');
  if (!state.legacyRoutePreserved || !state.doctorSignInVisible || state.assistantManagementFormVisible) {
    throw new Error("Legacy Assistant admin alias must retain the Doctor-authenticated route without exposing an unauthenticated form: " + JSON.stringify(state));
  }
  const plusJakartaSans = await evaluate('document.fonts.load("400 16px \\"Plus Jakarta Sans\\"").then((faces) => faces.length > 0)');
  if (!plusJakartaSans) throw new Error("Doctor Assistant-management gate did not load the bundled Plus Jakarta Sans font.");
  await capture("assistant-admin-auth-gate-1440x1000.png", 1440, 1000);
  await capture("assistant-admin-auth-gate-768x1024.png", 768, 1024);
  await capture("assistant-admin-auth-gate-390x844.png", 390, 844, true);
  return { ...state, plusJakartaSans };
}


async function verifyAssistantManagementWithSyntheticOwner() {
  await evaluate(`(() => {
    const nativeFetch = window.fetch.bind(window);
    let assistantCreated = false;
    window.__oralynSyntheticAssistantCreated = false;
    window.fetch = async (input, init = {}) => {
      const rawUrl = typeof input === "string" ? input : input.url;
      const url = new URL(rawUrl, location.href);
      const method = String(init.method || (input instanceof Request ? input.method : "GET")).toUpperCase();
      const json = (payload, status = 200) => new Response(JSON.stringify(payload), {
        status,
        headers: { "Content-Type": "application/json" },
      });
      if (url.pathname === "/v1/dental/auth/password/login" && method === "POST") {
        return json({ access_token: "synthetic-doctor-owner-token", token_type: "bearer", expires_in: 3600 });
      }
      if (url.pathname === "/v1/dental/auth/me") {
        return json({ user: { id: "synthetic-owner", email: "owner.synthetic@example.test", clinic_id: "clinic-synthetic", role: "doctor" } });
      }
      if (url.pathname === "/v1/dental/auth/workspaces") {
        return json({ workspaces: [{ id: "clinic-synthetic", clinic_id: "clinic-synthetic", organisation_id: "org-synthetic", name: "Synthetic Clinic", role: "owner" }] });
      }
      if (url.pathname === "/v1/dental/patients" || url.pathname === "/v1/dental/appointments") return json([]);
      if (url.pathname === "/v1/dental/doctor/dashboard/summary") return json({});
      if (url.pathname === "/v1/dental/clinic-assistants" && method === "GET") {
        return json(assistantCreated ? [{ id: "synthetic-assistant", email: "assistant.synthetic@example.test", active: true }] : []);
      }
      if (url.pathname === "/v1/dental/clinic-assistants" && method === "POST") {
        assistantCreated = true;
        window.__oralynSyntheticAssistantCreated = true;
        return json({ result: { id: "synthetic-assistant", email: "assistant.synthetic@example.test", active: true } }, 201);
      }
      if (url.pathname.startsWith("/v1/dental/") && method === "GET") return json([]);
      if (url.pathname.startsWith("/v1/dental/") && method !== "OPTIONS") return json({ result: {} });
      return nativeFetch(input, init);
    };
    return true;
  })()`);
  const emailFilled = await evaluate(`(() => {
    const email = document.querySelector('input[type="email"]');
    const password = document.querySelector('input[type="password"]');
    if (!email || !password) return false;
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    set.call(email, "owner.synthetic@example.test");
    email.dispatchEvent(new Event("input", { bubbles: true }));
    email.dispatchEvent(new Event("change", { bubbles: true }));
    set.call(password, "SyntheticDoctorOwnerPass#2026!");
    password.dispatchEvent(new Event("input", { bubbles: true }));
    password.dispatchEvent(new Event("change", { bubbles: true }));
    const form = email.closest("form");
    if (!form) return false;
    form.querySelector("button.oralyn-signin")?.click();
    return true;
  })()`);
  if (!emailFilled) throw new Error("Synthetic Doctor owner login form could not be completed.");
  await waitFor(() => evaluate('Boolean(document.querySelector(".assistant-management-form"))'));
  const formState = await evaluate('(() => ({ formVisible: Boolean(document.querySelector(".assistant-management-form")), ownerWorkspaceVisible: document.body.innerText.includes("Synthetic Clinic") }))()');
  if (!formState.formVisible) throw new Error("Owner workspace did not expose the Assistant management form: " + JSON.stringify(formState));
  const created = await evaluate(`(() => {
    const form = document.querySelector(".assistant-management-form");
    if (!form) return false;
    const inputs = form.querySelectorAll("input");
    if (inputs.length < 2) return false;
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    set.call(inputs[0], "assistant.synthetic@example.test");
    inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    inputs[0].dispatchEvent(new Event("change", { bubbles: true }));
    set.call(inputs[1], "SyntheticAssistantPass#2026!");
    inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
    inputs[1].dispatchEvent(new Event("change", { bubbles: true }));
    form.querySelector('button[type="submit"]')?.click();
    return true;
  })()`);
  if (!created) throw new Error("Synthetic Assistant account form could not be submitted.");
  await waitFor(() => evaluate('window.__oralynSyntheticAssistantCreated === true && document.body.innerText.includes("assistant.synthetic@example.test")'));
  const result = await evaluate('(() => ({ formVisible: Boolean(document.querySelector(".assistant-management-form")), accountCreationSubmitted: window.__oralynSyntheticAssistantCreated === true, assistantListed: document.body.innerText.includes("assistant.synthetic@example.test"), successNotice: document.body.innerText.includes("Separate Clinic Assistant account created") }))()');
  if (!result.formVisible || !result.accountCreationSubmitted || !result.assistantListed || !result.successNotice) {
    throw new Error("Synthetic owner Assistant account creation UI failed: " + JSON.stringify(result));
  }
  return result;
}


(async () => {
  try {
    await waitFor(async () => {
      const response = await fetch("http://127.0.0.1:" + port + "/json/list").catch(() => null);
      if (!response || !response.ok) return false;
      const targets = await response.json();
      return targets.find((target) =>
        target.type === "page" && target.webSocketDebuggerUrl && target.url.startsWith(baseUrl)
      );
    });
    const targets = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
    const target = targets.find((item) =>
      item.type === "page" && item.webSocketDebuggerUrl && item.url.startsWith(baseUrl)
    );
    if (!target) throw new Error("Chrome page target not found");

    ws = new WebSocket(target.webSocketDebuggerUrl);
    ws.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.method === "Runtime.exceptionThrown") {
        runtimeErrors.push(message.params.exceptionDetails?.text || "runtime exception");
      }
      if (message.method === "Log.entryAdded" && message.params.entry?.level === "error") {
        runtimeErrors.push(message.params.entry.text);
      }
      if (message.method === "Network.requestWillBeSent") {
        const request = message.params.request;
        if (request?.method === "POST" && request.url === apiBase.replace(/\/$/, "") + "/v1/dental/public/appointments") {
          bookingNetworkRequests.push({
            requestId: message.params.requestId,
            method: request.method,
            url: request.url,
            postData: request.postData || "",
            status: null,
          });
        }
      }
      if (message.method === "Network.responseReceived") {
        const response = message.params.response;
        const tracked = bookingNetworkRequests.find((item) => item.requestId === message.params.requestId);
        if (tracked) tracked.status = response.status;
        if (response && response.status >= 400 && response.url?.startsWith(baseUrl)) {
          runtimeErrors.push("HTTP " + response.status + " " + response.url);
        }
      }
      if (message.id && pending.has(message.id)) {
        const request = pending.get(message.id);
        pending.delete(message.id);
        message.error
          ? request.reject(new Error(message.error.message))
          : request.resolve(message.result || {});      }
    });
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    await send("Network.enable");

    const fontResults = {};
    fontResults.doctorLogin = await captureCurrent(
      "Sign in with your clinic-issued email and password",
      "doctor-login"
    );
    const accessibilityResults = {};
    accessibilityResults.doctorKeyboardFocus = await verifyKeyboardFocus();
    accessibilityResults.reducedMotion = await verifyReducedMotion();
    const approvedLogoAssets = await evaluate(`(() => {
      const wordmark = document.querySelector(".oralyn-vector-brand img");
      const appIcon = document.querySelector('link[rel="icon"][href="/oralyn-app-icon.png"]');
      return {
        wordmark: Boolean(wordmark && wordmark.complete && wordmark.naturalWidth > 0 && wordmark.getAttribute("src") === "/oralyn-approved-master.png"),
        appIcon: Boolean(appIcon && appIcon.href === location.origin + "/oralyn-app-icon.png")
      };
    })()`);
    if (!approvedLogoAssets.wordmark || !approvedLogoAssets.appIcon) {
      throw new Error("Approved Oralyn logo assets did not load on the Doctor sign-in screen.");
    }
    fontResults.assistantLogin = await navigate(
      "/assistant/",
      "CLINIC ASSISTANT PORTAL",
      "assistant-login"
    );
    accessibilityResults.assistantKeyboardFocus = await verifyKeyboardFocus();
    await send("Page.navigate", { url: baseUrl + "/doctor/dashboard" });
    await waitFor(() => evaluate(
      'location.pathname === "/doctor/dashboard" && document.body.innerText.includes("Sign in with your clinic-issued email and password")'
    ));
    const switchedToPatient = await evaluate(
      "(() => { const button = document.querySelector('button.oralyn-patient-link'); if (!button || !(button.innerText || '').includes('Book an appointment')) return false; button.click(); return true; })()"
    );
    if (!switchedToPatient) throw new Error("Doctor-to-public-patient portal link was not found.");
    await waitFor(() => evaluate(
      'location.pathname === "/patient/booking/" && document.body.innerText.includes("Request an appointment")'
    ));

    // The public patient booking route must survive a hard reload without patient login.
    await send("Page.reload", { ignoreCache: true });
    await waitFor(() => evaluate(
      'location.pathname === "/patient/booking/" && document.body.innerText.includes("Request an appointment")'
    ));
    await evaluate("history.back()");
    await waitFor(() => evaluate(
      'location.pathname === "/doctor/dashboard" && document.body.innerText.includes("Sign in with your clinic-issued email and password")'
    ));
    await evaluate("history.forward()");
    await waitFor(() => evaluate(
      'location.pathname === "/patient/booking/" && document.body.innerText.includes("Request an appointment")'
    ));
    fontResults.patientHome = await captureCurrent("Request an appointment", "patient-booking");

    await send("Page.navigate", { url: baseUrl + "/patient/login" });
    await waitFor(() => evaluate(
      'location.pathname === "/patient/home/" && document.body.innerText.includes("Your smile, your care.")'
    ));
    fontResults.patientLegacyLoginRedirect = true;

    const seedExpression = '(() => {'
      + 'const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());'
      + 'const part = (type) => parts.find((item) => item.type === type)?.value || "";'
      + 'const today = part("year") + "-" + part("month") + "-" + part("day");'
      + 'const nextDay = new Date(today + "T00:00:00Z"); nextDay.setUTCDate(nextDay.getUTCDate() + 1);'
      + 'const date = nextDay.toISOString().slice(0, 10);'
      + 'const dateDigits = today.replaceAll("-", "");'
      + 'const idempotencyKey = "oralyn-staging-browser-e2e-" + dateDigits;'
      + 'const digits = dateDigits.slice(-8);'
      + 'const seed = { idempotencyKey, name: "Oralyn Browser Synthetic QA", phone: "+919" + digits + "0", date };'
      + 'sessionStorage.setItem("oralyn_public_booking_idempotency", idempotencyKey);'
      + 'sessionStorage.removeItem("oralyn_public_booking_pending");'
      + 'return seed;'
      + '})()';
    const bookingSeed = await evaluate(seedExpression);
    fontResults.patientBooking = await navigate(
      "/patient/booking/",
      "Request an appointment",
      "patient-booking"
    );
    accessibilityResults.guestBookingKeyboardFocus = await verifyKeyboardFocus();
    fontResults.patientBookingValidation = await verifyPublicBookingForm();
    accessibilityResults.guestBookingRequiredLabels = fontResults.patientBookingValidation.requiredLabelFields;
    // Run the synthetic booking against this PR's local preview bundle, not the
    // separately deployed production portal. The preview origin is explicitly
    // allowlisted by the isolated staging API for browser acceptance.
    const browserE2EOrigin = new URL(baseUrl).origin;
    await send("Page.navigate", { url: browserE2EOrigin + "/patient/booking/" });
    await waitFor(() => evaluate(
      "location.origin === " + JSON.stringify(browserE2EOrigin) + " && Boolean(document.querySelector('#booking'))"
    ));
    await evaluate(
      "sessionStorage.setItem('oralyn_public_booking_idempotency', " + JSON.stringify(bookingSeed.idempotencyKey) + ");" +
      "sessionStorage.removeItem('oralyn_public_booking_pending');"
    );
    await send("Page.reload", { ignoreCache: true });
    await waitFor(() => evaluate(
      "location.origin === " + JSON.stringify(browserE2EOrigin) + " && Boolean(document.querySelector('#booking'))"
    ));
    fontResults.guestBookingBrowserE2E = await submitSyntheticGuestBooking(bookingSeed);
    fontResults.assistantAdmin = await captureAssistantAdminGate();
    fontResults.assistantAdminManagement = await verifyAssistantManagementWithSyntheticOwner();

    if (runtimeErrors.length) {
      throw new Error("Browser runtime/console errors: " + runtimeErrors.join(" | "));
    }

    const metadata = [
      "commit=" + commit,
      "environment=" + environment,
      "preview=" + baseUrl,
      "api=" + apiBase,
      "bundle=" + jsFile,
      "bundle_sha256=" + bundleHash,
      "font_plus_jakarta_sans_loaded=" + fontResults.doctorLogin.plusJakartaSans,
      "font_playfair_display_loaded=" + fontResults.doctorLogin.playfairDisplay,
      "approved_logo_wordmark_loaded=" + approvedLogoAssets.wordmark,
      "approved_app_icon_loaded=" + approvedLogoAssets.appIcon,
      "pwa_service_worker_controlled=" + fontResults.doctorLogin.pwa.controlled,
      "pwa_cache_name_present=" + fontResults.doctorLogin.pwa.cachePresent,
      "pwa_api_cache_entries=" + fontResults.doctorLogin.pwa.forbidden.length,
      "synthetic_patient_data=staging_synthetic_only",
      "assistant_login_screen_captured=" + Boolean(fontResults.assistantLogin),
      "patient_login_redirect=" + Boolean(fontResults.patientLegacyLoginRedirect),
      "authenticated_screens=false",
      "mobile_viewport=390x844",
      "assistant_admin_auth_gate=passed",
      "guest_booking_validation=passed",
      "guest_booking_browser_e2e=" + fontResults.guestBookingBrowserE2E.passed,
      "guest_booking_browser_http_status=" + fontResults.guestBookingBrowserE2E.httpStatus,
      "guest_booking_browser_duplicate_click_blocked=" + fontResults.guestBookingBrowserE2E.duplicateClickBlocked,
      "public_booking_api_origin=" + fontResults.patientBookingValidation.apiOrigin,
      "guest_booking_service_count=" + fontResults.patientBookingValidation.catalogueCount,
      "assistant_admin_management_form_visible=" + fontResults.assistantAdminManagement.formVisible,
      "assistant_admin_account_creation_ui=" + fontResults.assistantAdminManagement.accountCreationSubmitted,
      "assistant_admin_account_list_updated=" + fontResults.assistantAdminManagement.assistantListed,
      "assistant_admin_plus_jakarta_sans_loaded=" + fontResults.assistantAdmin.plusJakartaSans,
      "role_route_refresh_back_forward=passed",
      "keyboard_focus_doctor_login=passed",
      "keyboard_focus_assistant_login=passed",
      "keyboard_focus_guest_booking=passed",
      "guest_booking_required_field_labels=passed",
      "reduced_motion_preference=passed",
      "runtime_errors=none",
    ].join("\n") + "\n";
    fs.writeFileSync(path.join(output, "build-info.txt"), metadata);
    fs.writeFileSync(path.join(output, "runtime-errors.txt"), "none observed during signed-out public-route capture\n");
    console.log(JSON.stringify({
      commit, environment, baseUrl, apiBase, bundle: jsFile, bundleHash,
      fontResults, accessibilityResults, approvedLogoAssets, pwa: fontResults.doctorLogin.pwa, runtimeErrors,
      screenshots: fs.readdirSync(output).filter((name) => name.endsWith(".png")),
    }));
  } finally {
    if (ws) ws.close();
    try { process.kill(chrome.pid); } catch {}
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
})().catch((error) => {
  console.error(error.stack || error);
  process.exit(1);
});
