// Exercise the real route with synthetic leads, mocked providers and no secrets.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const route = fs.readFileSync("app/api/lead/route.js", "utf8")
  .replace(/^import .*describeEstimateRoute.*$/m, "")
  .replace("export async function POST", "async function POST");
const id = "d6129fc6-b278-4bde-815f-12bf567efbdc";
const small = "Studio / 1 Bedroom";
const future = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

async function check(landing, options = {}) {
  const { size = small, date = "", hp = "", age = 45000, fail = [], blocked = false } = options;
  const writes = {};
  const alerts = [];
  const context = {
    URL, Response, AbortSignal,
    process: { env: { SMARTMOVING_PROVIDER_KEY: "mock", SMARTMOVING_REFERRAL_PROVIDER_KEY: "mock" } },
    fetch: async (url, init) => {
      const host = new URL(url).hostname;
      if (host === "marketing.castleexpressmoving.com") {
        alerts.push(JSON.parse(init.body).target);
        return new Response("{}");
      }
      const provider = host === "api.smartmoving.com" ? "crm" : host === "formspree.io" ? "email" : "unexpected";
      writes[provider] = JSON.parse(init.body);
      return new Response("{}", { status: fail.includes(provider) ? 503 : 200 });
    },
  };
  vm.runInNewContext(route, context);
  const body = {
    form: "estimate", hp, oaiEventId: id, renderedAt: Date.now() - age,
    formspree: { landing, moveSize: size, moveDate: date, moveFrom: "06082", moveTo: "06040",
      name: "Jane Miller", phone: "8605550123", email: "jane@example.com" },
    smartmoving: { FullName: "Jane Miller", PhoneNumber: "8605550123", Email: "jane@example.com",
      MoveSize: size, OriginAddressFull: "06082", DestinationAddressFull: "06040",
      UserOptIn: true, Notes: "Existing note" },
  };
  if (date) body.smartmoving.MoveDate = date.replaceAll("-", "");
  const response = await context.POST({ json: async () => body, headers: new Headers() });
  const result = await response.json();
  assert.deepEqual(alerts.sort(), fail.map(key => key === "crm" ? "smartmoving" : "formspree").sort());
  if (blocked) {
    assert.deepEqual(result, { ok: true, s: 1 });
    assert.deepEqual(writes, {});
    return;
  }
  assert.equal(result.s, undefined);
  assert.equal(result.ok, fail.length < 2);
  assert.equal(response.status, fail.length === 2 ? 502 : 200);
  assert.deepEqual(Object.keys(writes).sort(), ["crm", "email"]);
  assert.equal(writes.email.lead_id, id);
  assert.equal(writes.crm.Notes, "Existing note | Web ID " + id);
}

(async () => {
  for (const landing of ["free-estimate", "brochure"]) {
    await check(landing);
    await check(landing, { date: future });
    await check(landing, { size: "2 Bedrooms" });
    await check(landing, { hp: "bot", blocked: true });
    await check(landing, { age: 1000, blocked: true });
    await check(landing, { fail: ["crm"] });
    await check(landing, { fail: ["email"] });
    await check(landing, { fail: ["crm", "email"] });
  }
  await check("legacy", { blocked: true });
  console.log("test-landing-leads: 17 cases passed");
})().catch(error => { console.error(error); process.exitCode = 1; });
