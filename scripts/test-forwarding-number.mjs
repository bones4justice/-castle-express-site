// The parts of lib/forwardingNumberKeeper.js that are plain string logic.
import assert from "node:assert";
import { numberPattern, replacementIn, hrefFor } from "../lib/forwardingNumberKeeper.js";

const REAL = "(888) 553-4503";
let failed = 0;
const check = (name, fn) => { try { fn(); console.log("  ok: " + name); } catch (e) { failed++; console.log("FAIL: " + name + "\n  " + e.message); } };

check("matches our number however it is punctuated, and nothing else", () => {
  for (const s of ["(888) 553-4503", "888-553-4503", "888.553.4503", "Call 888 553 4503 today"]) assert.ok(numberPattern(REAL).test(s), s);
  for (const s of ["(860) 757-9150", "USDOT 2307446", "since 2011", "888-553-450"]) assert.ok(!numberPattern(REAL).test(s), s);
});

check("a swap is recognised and the replacement is returned exactly", () => {
  assert.strictEqual(replacementIn("(888) 553-4503", "(860) 555-0199", REAL), "(860) 555-0199");
  assert.strictEqual(replacementIn("Call us at (888) 553-4503 or fill out the form.", "Call us at (860) 555-0199 or fill out the form.", REAL), "(860) 555-0199");
  assert.strictEqual(replacementIn("Or call (888) 553-4503", "Or call (475) 221-0000", REAL), "(475) 221-0000");
});

check("edits that are not a swap of our number are ignored", () => {
  assert.strictEqual(replacementIn("We usually reply within 20 minutes.", "We’ll call you this morning.", REAL), null);
  assert.strictEqual(replacementIn("(888) 553-4503", "(888) 553-4503", REAL), null);
  assert.strictEqual(replacementIn("Call (888) 553-4503", "Call us now", REAL), null);          // number removed, not swapped
  assert.strictEqual(replacementIn("Call (888) 553-4503 now", "Ring (860) 555-0199 now", REAL), null); // text around it changed too
  assert.strictEqual(replacementIn("(860) 757-9150", "(860) 555-0199", REAL), null);            // somebody else's number
});

check("the number going back to ours, or on to a newer one, is recognised from the shown number", () => {
  assert.strictEqual(replacementIn("(860) 555-0199", "(888) 553-4503", "(860) 555-0199"), "(888) 553-4503");
  assert.strictEqual(replacementIn("Call (860) 555-0199", "Call (860) 555-0142", "(860) 555-0199"), "(860) 555-0142");
});

check("fallback link for a number as shown on screen", () => {
  assert.strictEqual(hrefFor("(860) 555-0199"), "tel:+18605550199");
  assert.strictEqual(hrefFor("1-860-555-0199"), "tel:+18605550199");
  assert.strictEqual(hrefFor("555-0199"), null);
});

console.log(failed ? `\ntest-forwarding-number: ${failed} case(s) failed` : "\ntest-forwarding-number: all cases passed");
process.exit(failed ? 1 : 0);
