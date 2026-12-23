import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { build } from "./build.mjs";
import { LEGAL_VARS } from "../src/legal.js";

// Production builds require them (src/legal.js).
const LEGAL = Object.fromEntries(Object.keys(LEGAL_VARS).map((name) => [name, "x"]));

const buildEs = (env) =>
  build({ PUBLIC_LEADS_ENDPOINT: "", PUBLIC_ANTISPAM_SITEKEY: "", PUBLIC_CTA_ES: "", PUBLIC_CTA_EN: "", CF_PAGES_BRANCH: "", ...env }, ["es/index.html"]);

const ON = { PUBLIC_LEADS_ENDPOINT: "/api/leads", PUBLIC_ANTISPAM_SITEKEY: "sitekey-test" };

test("without both variables the button stays disabled and no script is added", () => {
  for (const env of [{ PUBLIC_LEADS_ENDPOINT: "/api/leads" }, { PUBLIC_ANTISPAM_SITEKEY: "k" }]) {
    const html = buildEs(env);
    assert.match(html, /<button[^>]*type="submit"[^>]*disabled/);
    assert.doesNotMatch(html, /<script|data-endpoint/);
    assert.match(html, /entorno de pruebas/i);
  }
});

test("with both variables the form is wired; news is unchecked; main has no test notice", () => {
  const html = buildEs({ ...ON, CF_PAGES_BRANCH: "main", ...LEGAL, PUBLIC_CTA_ES: "Hablemos" });
  assert.match(html, /data-endpoint="\/api\/leads"/);
  assert.match(html, /data-sitekey="sitekey-test"/);
  assert.match(html, /<script src="\/lead-form\.js" defer><\/script>/);
  assert.match(html, /<input name="news" type="checkbox">/);
  assert.match(html, /Hablemos/);
  assert.doesNotMatch(html, /entorno de pruebas|Solicita una demo<\/a>/i);
});

// Runs public/lead-form.js against a minimal fake page.
function page(status) {
  const calls = { fetch: [], reset: 0, formReset: 0 };
  const button = { disabled: true };
  const output = { textContent: "" };
  let submit, added;
  const form = {
    dataset: { endpoint: "/api/leads", sitekey: "k", sending: "sending", sent: "sent", error: "error", invalid: "invalid", check: "check", loaderror: "loaderror" },
    querySelector: (s) => ({ "button[type=submit]": button, "[role=status]": output, ".turnstile": {} })[s],
    addEventListener: (_, fn) => (submit = () => fn({ preventDefault() {} })),
    reportValidity: () => true,
    reset: () => calls.formReset++,
  };
  const turnstile = { render: (_, o) => ((calls.render = o), "w1"), getResponse: () => calls.token, reset: () => calls.reset++ };
  let intersect;
  vm.runInNewContext(readFileSync("public/lead-form.js", "utf8"), {
    document: { querySelector: () => form, documentElement: { lang: "es" }, createElement: () => ({ remove() {} }), head: { append: (s) => (added = s) } },
    window: { turnstile },
    IntersectionObserver: class {
      constructor(fn) {
        intersect = () => fn([{ isIntersecting: true }]);
      }
      observe() {}
      disconnect() {}
    },
    FormData: class extends Map {
      constructor() {
        super(Object.entries({ name: "Ada", email: "ada@example.test", org: "", type: "museo", message: "" }));
      }
    },
    fetch: async (url, init) => {
      calls.fetch.push({ url, body: JSON.parse(init.body) });
      return { status };
    },
  });
  return { calls, button, output, submit: () => submit(), scroll: () => intersect(), script: () => added };
}

test("Turnstile loads on approach, then the lead is sent and the token reset", async () => {
  const p = page(201);
  assert.equal(p.script(), undefined);
  p.scroll();
  assert.match(p.script().src, /^https:\/\/challenges\.cloudflare\.com\/turnstile\//);
  p.script().onload();
  assert.equal(p.calls.render.action, "lead");
  assert.equal(p.button.disabled, false);

  await p.submit();
  assert.equal(p.output.textContent, "check");
  assert.equal(p.calls.fetch.length, 0);

  p.calls.token = "tok";
  await p.submit();
  assert.deepEqual(p.calls.fetch[0].body, { lang: "es", news: false, token: "tok", name: "Ada", email: "ada@example.test", org: "", type: "museo", message: "" });
  assert.equal(p.output.textContent, "sent");
  assert.equal(p.calls.formReset, 1);
  assert.equal(p.calls.reset, 1);
  assert.equal(p.button.disabled, false);
});

test("errors keep the typed data, and a script load failure is reported", async () => {
  for (const [status, key] of [[400, "invalid"], [503, "error"]]) {
    const p = page(status);
    p.scroll();
    p.script().onload();
    p.calls.token = "tok";
    await p.submit();
    assert.equal(p.output.textContent, key);
    assert.equal(p.calls.formReset, 0);
    assert.equal(p.calls.reset, 1);
  }
  const p = page(201);
  p.scroll();
  p.script().onerror();
  assert.equal(p.output.textContent, "loaderror");
  assert.equal(p.button.disabled, true);
});
