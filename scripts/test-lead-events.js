#!/usr/bin/env node
// Plain-node tests (no framework) for the two pieces that decide what GA4
// counts as a lead and where tags load. Runs in prebuild, so a regression
// fails the build instead of shipping.
//
//   lib/leadEvents.js          generate_lead: exactly once per accepted lead
//   lib/trackerLoaderScript.js tags load on the production host only, and
//                              late unless the visitor arrived on an ad link
//   source scan                no form sends generate_lead on its own again
//
// Both libs are ESM inside a CommonJS package, so they are evaluated in a vm
// sandbox with the "export " keywords stripped (same trick as test-utm.js).
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const ROOT = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const strip = (src) => src.replace(/^export /gm, "");

let failures = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`  ok: ${name}`);
  } catch (e) {
    failures++;
    console.error(`FAIL: ${name}`);
    console.error(`  ${e.message}`);
  }
}

// ── lib/leadEvents.js ──
function loadLeadEvents({ withGtag = true } = {}) {
  const calls = [];
  const sandbox = { Set, String, window: {} };
  if (withGtag) sandbox.window.gtag = (...args) => calls.push(args);
  vm.createContext(sandbox);
  vm.runInContext(strip(read("lib/leadEvents.js")), sandbox);
  return { ...sandbox, calls };
}

check("generate_lead: one accepted submission sends one event, targeted at GA4", () => {
  const m = loadLeadEvents();
  assert.strictEqual(m.sendGenerateLead("sub-1", { event_label: "estimate_form" }), true);
  assert.strictEqual(m.calls.length, 1);
  const [kind, name, params] = m.calls[0];
  assert.strictEqual(kind, "event");
  assert.strictEqual(name, "generate_lead");
  assert.strictEqual(params.send_to, "G-97Z4EHJM63");
  assert.strictEqual(params.event_label, "estimate_form");
  assert.strictEqual(params.lead_id, "sub-1");
});

check("a broken tracker cannot turn an accepted lead into a failed submission", () => {
  const m = loadLeadEvents();
  m.window.gtag = () => { throw new Error("blocked"); };
  assert.strictEqual(m.sendGenerateLead("id"), false);
});

check("estimate tracking starts once, survives a broken vendor and omits query strings", () => {
  const events = [];
  const queued = [];
  const context = {
    window: {
      location: { pathname: "/brochure/", search: "?name=private" },
      gtag: (...args) => events.push(args),
      fbq: () => { throw new Error("unavailable"); },
      oaiq: () => events.push("oaiq"),
      clarity: () => events.push("clarity"),
      requestAnimationFrame: (fn) => queued.push(fn),
      setTimeout: (fn) => queued.push(fn),
    },
    document: { cookie: "", hidden: false }, GA4_ID: "test",
    geVariantForLead: () => "not_in_test", readVariantCookie: () => null,
  };
  vm.runInNewContext(strip(read("lib/estimateTracking.js").replace(/^import .*$/gm, "")), context);
  const started = { current: false };
  context.trackEstimateStart(started, "brochure_landing");
  context.trackEstimateStart(started, "brochure_landing");
  assert.strictEqual(events.length, 0, "the event must not be sent inside the tap");
  while (queued.length) queued.shift()(); // next frame, then the timer behind it
  assert.strictEqual(events.length, 1);
  assert.strictEqual(events[0][2].send_to, "test");
  // A hidden tab has no frames: the event must still go out.
  context.document.hidden = true;
  context.trackSoon("step_view", { step_name: "size" });
  while (queued.length) queued.shift()();
  assert.strictEqual(events.length, 2);
  assert.strictEqual(events[1][1], "step_view");
  events.pop();
  assert.strictEqual(events[0][1], "estimate_start");
  assert.strictEqual(events[0][2].form_location, "/brochure/");
  assert.ok(!JSON.stringify(events).includes("private"));
  context.trackAcceptedPixels("submission");
  assert.deepStrictEqual(events.slice(1), ["oaiq", "clarity"]);
});

check("generate_lead: the same submission can never send it twice", () => {
  const m = loadLeadEvents();
  m.sendGenerateLead("sub-1", {});
  assert.strictEqual(m.sendGenerateLead("sub-1", {}), false);
  assert.strictEqual(m.sendGenerateLead("sub-1", { event_label: "other" }), false);
  assert.strictEqual(m.calls.length, 1);
});

check("generate_lead: two different leads send two events", () => {
  const m = loadLeadEvents();
  m.sendGenerateLead("sub-1", {});
  m.sendGenerateLead("sub-2", {});
  assert.strictEqual(m.calls.length, 2);
});

check("generate_lead: no submission id, no event; missing gtag never throws", () => {
  const m = loadLeadEvents();
  assert.strictEqual(m.sendGenerateLead("", {}), false);
  assert.strictEqual(m.sendGenerateLead(undefined, {}), false);
  assert.strictEqual(m.calls.length, 0);
  assert.strictEqual(loadLeadEvents({ withGtag: false }).sendGenerateLead("sub-1", {}), false);
});

// ── source scan: one sender only ──
// The three estimate forms must go through sendGenerateLead. The promo forms
// below still push it themselves (one push, after their own accepted
// submit); they are listed so any NEW sender has to be added here on purpose.
const ALLOWED_DIRECT_SENDERS = new Set([
  "lib/leadEvents.js",
  "app/postcards/PostcardForm.js",
  "app/referral/ReferralForm.js",
  "app/storage-offer/page.js",
  "app/princess-packing/PackingEstimateForm.js",
]);

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${ent.name}`;
    if (ent.isDirectory()) walk(rel, out);
    else if (/\.(js|jsx|mjs)$/.test(ent.name)) out.push(rel);
  }
  return out;
}

check("source: only the listed files push generate_lead themselves", () => {
  const offenders = [];
  for (const rel of [...walk("app"), ...walk("components"), ...walk("lib")]) {
    // A push looks like gtag("event", "generate_lead" or track("generate_lead".
    if (/["']generate_lead["']/.test(read(rel).replace(/\/\/.*$/gm, "")) && !ALLOWED_DIRECT_SENDERS.has(rel))
      offenders.push(rel);
  }
  assert.deepStrictEqual(offenders, []);
});

check("source: each estimate form calls sendGenerateLead exactly once", () => {
  for (const rel of ["components/EstimateForm.js", "components/LandingEstimateForm.js", "components/StepEstimateForm.js"]) {
    const n = (read(rel).match(/sendGenerateLead\(/g) || []).length;
    assert.strictEqual(n, 1, `${rel}: ${n} calls`);
    assert.ok(/inFlight\.current = true/.test(read(rel)), `${rel}: no in-flight lock`);
  }
});

check("source: step buttons are not submit buttons", () => {
  // Intermediate "Continue" buttons in the inline step form (EstimateForm) and
  // /free-estimate (LandingEstimateForm) must be type="button" so they can
  // never submit the form or reach the lead code.
  for (const [rel, label] of [["components/EstimateForm.js", "Continue"], ["components/LandingEstimateForm.js", "Continue"]]) {
    const src = read(rel);
    const at = src.indexOf(label);
    assert.ok(at > 0, `${rel}: label "${label}" not found`);
    const open = src.lastIndexOf("<button", at);
    assert.ok(/type="button"/.test(src.slice(open, at)), `${rel}: "${label}" is not type="button"`);
  }
});

// ── lib/trackerLoaderScript.js ──
function loadTrackerModule() {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(strip(read("lib/trackerLoaderScript.js")), sandbox);
  return vm.runInContext("({ TRACKER_LOADER_SCRIPT, PROD_HOST, DEFER_MS, GA4_CAP_MS, TAP_QUIET_MS, TAP_HOLD_CAP_MS })", sandbox);
}

// Minimal browser: records injected script URLs and listeners, and keeps its
// own clock, so "two and a half quiet seconds" can be tested in no time.
function runLoader({ host, search = "", ua = "Mozilla/5.0 (iPhone) Safari", webdriver = false, readyState = "complete", hydrated = false }) {
  const { TRACKER_LOADER_SCRIPT } = loadTrackerModule();
  const injected = [];
  const preloaded = [];
  const listeners = {};
  const docListeners = {};
  const timers = [];
  const clock = { now: 1700000000000 };
  let nextId = 1;
  class FakeDate { getTime() { return clock.now; } }
  const window = {
    location: { hostname: host, search },
    navigator: { userAgent: ua, webdriver },
    addEventListener: (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); },
    removeEventListener: (type, fn) => { listeners[type] = (listeners[type] || []).filter((f) => f !== fn); },
    setTimeout: (fn, ms) => { const id = nextId++; timers.push({ id, fn, ms, at: clock.now + ms }); return id; },
    clearTimeout: (id) => { const i = timers.findIndex((t) => t.id === id); if (i >= 0) timers.splice(i, 1); },
  };
  if (hydrated) window.__ceHydrated = true;
  const document = {
    readyState,
    cookie: "",
    // Scripts that will run are recorded in injected; background fetches
    // (<link rel="preload">) in preloaded.
    head: { appendChild: (el) => { if (el.rel === "preload") preloaded.push(el.href); else injected.push(el.src); } },
    createElement: () => ({ setAttribute(k, v) { this[k] = v; } }),
    addEventListener: (type, fn) => { (docListeners[type] = docListeners[type] || []).push(fn); },
  };
  const sandbox = { window, document, Date: FakeDate };
  vm.createContext(sandbox);
  vm.runInContext(TRACKER_LOADER_SCRIPT, sandbox);
  const fire = (type) => (listeners[type] || []).slice().forEach((fn) => fn());
  const fireDoc = (type, event) => (docListeners[type] || []).slice().forEach((fn) => fn(event));
  const runNext = () => { timers.sort((x, y) => x.at - y.at); const t = timers.shift(); clock.now = Math.max(clock.now, t.at); t.fn(); };
  // Run every timer in time order until none are left.
  const runTimers = () => { let guard = 0; while (timers.length) { if (++guard > 10000) throw new Error("timers never settle"); runNext(); } };
  // Run (and remove) only the timers set for exactly this delay.
  const runTimersAt = (ms) => { for (let i = 0; i < timers.length;) { if (timers[i].ms === ms) { const t = timers.splice(i, 1)[0]; clock.now = Math.max(clock.now, t.at); t.fn(); } else i++; } };
  // Let this much time pass, running whatever comes due on the way.
  const advance = (ms) => { const end = clock.now + ms; for (;;) { timers.sort((x, y) => x.at - y.at); if (!timers.length || timers[0].at > end) break; runNext(); } clock.now = end; };
  const has = (needle) => injected.some((src) => src.includes(needle));
  return { window, injected, preloaded, listeners, timers, fire, fireDoc, runTimers, runTimersAt, advance, has };
}

const PROD = "www.castleexpressmoving.com";

check("host gate: previews and localhost load no tags at all", () => {
  for (const host of ["castle-express-site-abc123.vercel.app", "castle-express-si-git-x-team.vercel.app", "localhost", "castleexpressmoving.com.evil.example"]) {
    const b = runLoader({ host, search: "?gclid=abc" });
    b.fire("pointerdown");
    b.runTimers();
    assert.deepStrictEqual(b.injected, [], host);
    assert.strictEqual(b.window.__ceTrackers, "off", host);
    assert.strictEqual(typeof b.window.gtag, "function", `${host}: gtag shim missing`);
    assert.strictEqual(b.window.fbq, undefined, host);
    assert.strictEqual(b.window.clarity, undefined, host);
  }
});

const GA4_LIB = "gtag/js?id=G-97Z4EHJM63";
const ga4Configs = (b) => Array.from(b.window.dataLayer).filter((a) => a && a[0] === "config" && a[1] === "G-97Z4EHJM63").length;

check("production, untagged visit: nothing loads at once; GA4 waits for React, the rest for the first tap", () => {
  const b = runLoader({ host: PROD });
  assert.strictEqual(b.injected.length, 0, "no tag library may load before the page is usable");
  assert.strictEqual(ga4Configs(b), 1, "GA4 settings must be queued from the start");
  assert.strictEqual(typeof b.window.fbq, "function"); // queues exist from the start
  b.fire("ce:hydrated");
  assert.strictEqual(b.injected.length, 0, "GA4 must not load inside React's own work");
  b.runTimersAt(200);
  assert.deepStrictEqual(b.injected.length, 1);
  assert.ok(b.has(GA4_LIB));
  b.fire("pointerdown");
  // Must yield past the tap's own frame so GTM does not stall INP.
  assert.ok(!b.has("gtm.js?id=GTM-KLR2TQC"), "first tap must not inject Tag Manager synchronously");
  b.runTimers();
  assert.ok(b.has("gtm.js?id=GTM-KLR2TQC"));
  assert.ok(b.has("fbevents.js") && b.has("clarity.ms/tag/wcqd0mksz9") && b.has("oaiq.min.js"));
  assert.strictEqual(b.injected.length, 5, "each tag exactly once");
  assert.strictEqual(ga4Configs(b), 1);
});

check("production: GA4 is never held back past the cap, even if React never attaches", () => {
  const { GA4_CAP_MS, DEFER_MS } = loadTrackerModule();
  assert.ok(GA4_CAP_MS >= 2000 && GA4_CAP_MS <= 6000, "cap out of range");
  assert.notStrictEqual(GA4_CAP_MS, DEFER_MS, "test relies on distinct delays");
  const b = runLoader({ host: PROD, readyState: "loading" });
  assert.strictEqual(b.injected.length, 0);
  assert.strictEqual(b.timers.filter((t) => t.ms === GA4_CAP_MS).length, 1);
  b.runTimersAt(GA4_CAP_MS);
  assert.deepStrictEqual(b.injected.length, 1);
  assert.ok(b.has(GA4_LIB));
  b.fire("ce:hydrated"); // React attaching later must not load it twice
  b.runTimers();
  assert.strictEqual(b.injected.filter((src) => src.includes(GA4_LIB)).length, 1);
});

check("production: GA4 starts on the next idle moment when React had already attached", () => {
  const b = runLoader({ host: PROD, hydrated: true });
  assert.strictEqual(b.injected.length, 0);
  b.runTimersAt(200);
  assert.ok(b.has(GA4_LIB));
});

const HEAVY = ["gtm.js?id=GTM-KLR2TQC", "fbevents.js", "oaiq.min.js"];
const noneOf = (b, list) => list.every((x) => !b.has(x));

check("production: tapping through a form holds the heavy tags until the taps pause", () => {
  const { TAP_QUIET_MS } = loadTrackerModule();
  const b = runLoader({ host: PROD });
  b.fire("pointerdown"); b.fire("click"); // first tap on a form tile
  b.advance(600);
  assert.ok(noneOf(b, HEAVY), "nothing heavy may start right after a tap");
  for (let i = 0; i < 6; i++) { b.advance(1000); b.fire("click"); } // one tap a second
  assert.ok(noneOf(b, HEAVY), "nothing heavy may start while taps keep coming");
  assert.ok(b.has("clarity.ms/tag/wcqd0mksz9"), "Clarity keeps its usual timing");
  b.fire("keydown"); // typing counts as well
  b.advance(TAP_QUIET_MS - 100);
  assert.ok(noneOf(b, HEAVY), "still inside the quiet period");
  b.advance(200);
  assert.ok(b.has("gtm.js?id=GTM-KLR2TQC"), "Tag Manager starts once taps have paused");
  b.runTimers();
  assert.ok(b.has("fbevents.js") && b.has("oaiq.min.js"));
  assert.strictEqual(b.injected.length, 5, "each tag exactly once");
});

check("production: reaching a form's contact step starts every tag at once", () => {
  const b = runLoader({ host: PROD });
  b.fire("pointerdown"); b.fire("click");
  b.advance(500); b.fire("click");
  assert.ok(noneOf(b, HEAVY));
  b.fire("ce:contact-step");
  assert.ok(b.has("gtm.js?id=GTM-KLR2TQC"), "Tag Manager must start the moment the contact step opens");
  b.runTimers();
  assert.strictEqual(b.injected.length, 5);
  // Before any action at all (a form that opens on its contact step).
  const cold = runLoader({ host: PROD, readyState: "loading" });
  cold.fire("ce:contact-step");
  assert.ok(cold.has("gtm.js?id=GTM-KLR2TQC"));
});

check("production: a name, phone or email field, or sending any form, also starts every tag", () => {
  const field = (attrs) => ({ target: { tagName: "INPUT", getAttribute: (k) => attrs[k] || null } });
  for (const attrs of [{ type: "tel" }, { name: "phone" }, { name: "name" }, { autocomplete: "name" }, { type: "email" }, { autocomplete: "tel" }]) {
    const b = runLoader({ host: PROD });
    b.fire("pointerdown"); b.fire("click");
    b.fireDoc("focusin", field(attrs));
    assert.ok(b.has("gtm.js?id=GTM-KLR2TQC"), JSON.stringify(attrs));
  }
  for (const attrs of [{ autocomplete: "address-level2" }, { type: "checkbox" }, { name: "website" }, { type: "text", name: "fromTown" }]) {
    const b = runLoader({ host: PROD });
    b.fire("pointerdown"); b.fire("click");
    b.fireDoc("focusin", field(attrs));
    assert.ok(noneOf(b, HEAVY), `${JSON.stringify(attrs)} is not a contact field`);
  }
  const sent = runLoader({ host: PROD });
  sent.fire("pointerdown"); sent.fire("click");
  sent.fireDoc("submit", {});
  assert.ok(sent.has("gtm.js?id=GTM-KLR2TQC"));
});

check("production: the heavy tags are never held longer than the cap", () => {
  const { TAP_HOLD_CAP_MS, TAP_QUIET_MS } = loadTrackerModule();
  assert.ok(TAP_QUIET_MS >= 1500 && TAP_QUIET_MS <= 4000 && TAP_HOLD_CAP_MS >= 8000 && TAP_HOLD_CAP_MS <= 20000, "limits out of range");
  const b = runLoader({ host: PROD });
  b.fire("pointerdown"); b.fire("click");
  let waited = 0;
  while (waited < TAP_HOLD_CAP_MS - 1000) { b.advance(1000); waited += 1000; b.fire("click"); } // never pauses
  assert.ok(noneOf(b, HEAVY));
  b.advance(1100);
  assert.ok(b.has("gtm.js?id=GTM-KLR2TQC"), "cap reached");
});

check("production: GA4's bytes are fetched in the background at the start, and only GA4's", () => {
  const b = runLoader({ host: PROD });
  assert.deepStrictEqual(b.preloaded, ["https://www.googletagmanager.com/gtag/js?id=G-97Z4EHJM63"]);
  assert.strictEqual(b.injected.length, 0, "fetching is not running");
  b.fire("ce:hydrated"); b.runTimersAt(200);
  assert.deepStrictEqual(b.injected, b.preloaded, "the script that runs must be the exact address that was fetched");
  assert.deepStrictEqual(runLoader({ host: PROD, webdriver: true }).preloaded, [], "nothing is fetched for a bot");
  assert.deepStrictEqual(runLoader({ host: "castle-express-site-abc123.vercel.app" }).preloaded, [], "nothing is fetched on a preview");
});

check("production: GA4's library also waits for a pause in the tapping", () => {
  const { TAP_QUIET_MS, GA4_CAP_MS, TAP_HOLD_CAP_MS } = loadTrackerModule();
  const b = runLoader({ host: PROD });
  b.fire("pointerdown"); b.fire("click"); // tapped a form tile before React finished attaching
  b.fire("ce:hydrated");
  b.advance(500);
  assert.ok(!b.has(GA4_LIB), "not right after a tap");
  let waited = 500;
  while (waited < GA4_CAP_MS + 1500) { b.advance(1000); waited += 1000; b.fire("click"); }
  assert.ok(!b.has(GA4_LIB), "the 4 second limit does not apply while taps keep coming");
  b.advance(TAP_QUIET_MS + 100);
  assert.ok(b.has(GA4_LIB), "GA4 starts once taps have paused");
  assert.strictEqual(ga4Configs(b), 1);
  b.runTimers();
  assert.strictEqual(b.injected.filter((src) => src.includes(GA4_LIB)).length, 1, "exactly once");

  const contact = runLoader({ host: PROD });
  contact.fire("pointerdown"); contact.fire("click"); contact.fire("ce:hydrated");
  contact.advance(400); contact.fire("click");
  assert.ok(!contact.has(GA4_LIB));
  contact.fire("ce:contact-step");
  assert.ok(contact.has(GA4_LIB), "the contact step starts GA4 at once");

  const capped = runLoader({ host: PROD });
  capped.fire("pointerdown"); capped.fire("click"); capped.fire("ce:hydrated");
  let t = 0;
  while (t < TAP_HOLD_CAP_MS - 1000) { capped.advance(1000); t += 1000; capped.fire("click"); }
  assert.ok(!capped.has(GA4_LIB));
  capped.advance(1100);
  assert.ok(capped.has(GA4_LIB), "never held past the hold limit");
});

check("production: a visitor who only scrolls gets the tags as quickly as before", () => {
  const b = runLoader({ host: PROD });
  b.fire("touchstart"); b.fire("scroll"); // no click follows a scroll
  assert.ok(noneOf(b, HEAVY), "never in the same frame as the gesture");
  b.advance(300);
  assert.ok(b.has("gtm.js?id=GTM-KLR2TQC"));
});

check("production, untagged visit with no interaction: loads after the delay", () => {
  const { DEFER_MS } = loadTrackerModule();
  const b = runLoader({ host: PROD });
  assert.strictEqual(b.timers.filter((t) => t.ms === DEFER_MS).length, 1);
  assert.ok(!b.has("gtm.js"), "Tag Manager must wait on an untagged visit");
  b.runTimers();
  assert.strictEqual(b.injected.length, 5);
  b.fire("scroll"); // a later interaction must not load anything twice
  b.runTimers();
  assert.strictEqual(b.injected.length, 5);
});

check("production, ad click: Tag Manager loads right away, GA4 once the page is usable", () => {
  for (const search of ["?gclid=abc", "?utm_source=google&utm_medium=cpc", "?gbraid=x", "?wbraid=x"]) {
    const b = runLoader({ host: PROD, search });
    assert.ok(b.has("gtm.js?id=GTM-KLR2TQC"), search);
    assert.ok(!b.has(GA4_LIB), `${search}: GA4 library should wait for the page`);
    assert.strictEqual(ga4Configs(b), 1, `${search}: GA4 settings queued`);
    assert.ok(!b.has("fbevents.js"), `${search}: Meta should wait`);
    assert.ok(!b.has("clarity.ms"), `${search}: Clarity should wait`);
    b.fire("ce:hydrated");
    b.runTimersAt(200);
    assert.ok(b.has(GA4_LIB), search);
  }
  assert.ok(runLoader({ host: PROD, search: "?fbclid=F" }).has("fbevents.js"), "Meta click loads Meta");
});

check("production: a phone tap before Tag Manager loads is still queued for it", () => {
  // The site pushes click_phone to the dataLayer itself (app/layout.js), so
  // GA4 gets it directly and Tag Manager finds it in the queue when it loads.
  const b = runLoader({ host: PROD });
  b.window.gtag("event", "click_phone", { send_to: "G-97Z4EHJM63" });
  assert.ok(!b.has("gtm.js"));
  b.fire("pointerdown");
  b.runTimers();
  const dl = Array.from(b.window.dataLayer);
  const tap = dl.findIndex((a) => a && a[0] === "event" && a[1] === "click_phone");
  const gtmStart = dl.findIndex((a) => a && a.event === "gtm.js");
  assert.ok(tap >= 0 && gtmStart > tap, "click_phone must already be in the dataLayer when Tag Manager starts");
  const layout = read("app/layout.js");
  assert.ok(/gtag\('event', 'click_phone'/.test(layout), "click_phone is no longer pushed by the site");
});

check("production: GA4 config is pushed once and only on production", () => {
  const b = runLoader({ host: PROD, search: "?gclid=abc" });
  b.fire("pointerdown");
  b.runTimers();
  const configs = Array.from(b.window.dataLayer).filter((a) => a && a[0] === "config");
  assert.strictEqual(configs.length, 1);
  assert.strictEqual(configs[0][1], "G-97Z4EHJM63");
  assert.strictEqual(configs[0][2], undefined);
  const gtmStarts = Array.from(b.window.dataLayer).filter((a) => a && a.event === "gtm.js");
  assert.strictEqual(gtmStarts.length, 1);
});

check("production: Meta Contact for a phone tap is sent once, even when Tag Manager sends its own", () => {
  const b = runLoader({ host: PROD });
  const contacts = () => Array.from(b.window.fbq.queue).filter((a) => a[0] === "track" && a[1] === "Contact").length;
  b.window.fbq("track", "Contact"); // the site, on the tap
  b.window.fbq("track", "Contact"); // Tag Manager's tag, a moment later
  assert.strictEqual(contacts(), 1);
  b.window.fbq("track", "Lead"); // other events are never dropped
  b.window.fbq("track", "Lead");
  assert.strictEqual(Array.from(b.window.fbq.queue).filter((a) => a[1] === "Lead").length, 2);
  assert.ok(/window\.fbq\('track', 'Contact'\)/.test(read("app/layout.js")), "site no longer sends Contact on phone taps");
});

check("production, headless bot: GA4 is skipped, other tags still load", () => {
  const b = runLoader({ host: PROD, webdriver: true });
  b.fire("pointerdown");
  b.runTimers();
  assert.ok(!b.has("gtag/js?id=G-97Z4EHJM63"));
  assert.ok(b.has("gtm.js?id=GTM-KLR2TQC"));
});

check("speed-test switch: ?ce_trackers=on works on a preview, marked internal; ignored elsewhere", () => {
  const b = runLoader({ host: "castle-express-site-abc123.vercel.app", search: "?ce_trackers=on" });
  b.runTimers();
  assert.strictEqual(b.window.__ceTrackers, "forced");
  assert.strictEqual(b.injected.length, 5);
  const config = Array.from(b.window.dataLayer).find((a) => a && a[0] === "config");
  assert.strictEqual(config[2].traffic_type, "internal");
  const other = runLoader({ host: "example.com", search: "?ce_trackers=on" });
  other.runTimers();
  assert.deepStrictEqual(other.injected, []);
});

check("layout: tags are loaded by the loader only", () => {
  const layout = read("app/layout.js");
  assert.ok(layout.includes("TRACKER_LOADER_SCRIPT"));
  for (const needle of ["gtm.js?id=", "gtag/js?id=", "fbevents.js", "clarity.ms/tag", "oaiq.min.js"])
    assert.ok(!layout.includes(needle), `app/layout.js loads ${needle} directly`);
});

if (failures) {
  console.error(`\ntest-lead-events: ${failures} case(s) failed`);
  process.exit(1);
}
console.log("test-lead-events: all cases passed");
