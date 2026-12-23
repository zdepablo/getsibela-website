import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "./build.mjs";

const TOKEN = "0123456789abcdef0123456789abcdef";
const pages = ["index.html", "en/index.html", "404.html"];
const beacon = /cloudflareinsights|data-cf-beacon/;

test("flag on with token: every page includes the beacon", () => {
  const html = build({ PUBLIC_ANALYTICS_ENABLED: "true", PUBLIC_CF_BEACON_TOKEN: TOKEN }, pages);
  assert.equal(html.split("static.cloudflareinsights.com/beacon.min.js").length - 1, 3);
  assert.equal(html.split(TOKEN).length - 1, 3);
});

test("flag absent (default): no beacon and no Cloudflare Insights reference", () => {
  const html = build({ PUBLIC_ANALYTICS_ENABLED: "", PUBLIC_CF_BEACON_TOKEN: TOKEN }, pages);
  assert.doesNotMatch(html, beacon);
});

test("flag false: no beacon", () => {
  const html = build({ PUBLIC_ANALYTICS_ENABLED: "false", PUBLIC_CF_BEACON_TOKEN: TOKEN }, pages);
  assert.doesNotMatch(html, beacon);
});

test("flag on without a valid token: no beacon", () => {
  for (const t of ["", "short", `"><script>x</script>`]) {
    const html = build({ PUBLIC_ANALYTICS_ENABLED: "true", PUBLIC_CF_BEACON_TOKEN: t }, pages);
    assert.doesNotMatch(html, beacon);
  }
});

test("privacy fragments appear only when the beacon does, with no {{...}} left", async () => {
  const { analyticsNotice } = await import("../src/analytics.js");
  for (const lang of ["es", "en"]) {
    assert.equal(analyticsNotice({}, lang), null);
    assert.equal(analyticsNotice({ PUBLIC_ANALYTICS_ENABLED: "false" }, lang), null);
    const n = analyticsNotice({ PUBLIC_ANALYTICS_ENABLED: "true", PUBLIC_CF_BEACON_TOKEN: TOKEN, PUBLIC_CONTACT_EMAIL: "a@example.test" }, lang);
    assert.ok(n.purpose.includes("a@example.test"));
    assert.doesNotMatch(JSON.stringify(n), /\{\{|undefined/);
    assert.equal(analyticsNotice({ PUBLIC_ANALYTICS_ENABLED: "true", PUBLIC_CF_BEACON_TOKEN: "short" }, lang), null);
    const bare = analyticsNotice({ PUBLIC_ANALYTICS_ENABLED: "true", PUBLIC_CF_BEACON_TOKEN: TOKEN }, lang);
    assert.match(bare.purpose, /\[(pendiente|pending): /);
  }
});
