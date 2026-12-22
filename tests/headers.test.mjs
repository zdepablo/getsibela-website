import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const headers = Object.fromEntries(
  readFileSync("public/_headers", "utf8")
    .split(/\r?\n/)
    .filter((line) => line.startsWith("  "))
    .map((line) => {
      const i = line.indexOf(":");
      return [line.slice(0, i).trim().toLowerCase(), line.slice(i + 1).trim()];
    }),
);

test("HSTS is set without preload", () => {
  assert.match(headers["strict-transport-security"], /^max-age=\d+/);
  assert.doesNotMatch(headers["strict-transport-security"], /preload/);
});

test("framing is blocked by an enforced policy", () => {
  assert.equal(headers["x-frame-options"], "DENY");
  assert.equal(headers["content-security-policy"], "frame-ancestors 'none'");
});

test("the full CSP is Report-Only and allows the analytics beacon and Turnstile", () => {
  const csp = headers["content-security-policy-report-only"];
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self' https:\/\/static\.cloudflareinsights\.com/);
  assert.match(csp, /connect-src 'self' https:\/\/cloudflareinsights\.com/);
  assert.match(csp, /script-src [^;]*https:\/\/challenges\.cloudflare\.com/);
  assert.match(csp, /frame-src https:\/\/challenges\.cloudflare\.com;/);
  assert.doesNotMatch(csp, /unsafe-|frame-ancestors/);
});
