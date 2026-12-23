import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPages } from "./build.mjs";

const VARS = {
  PUBLIC_CONTROLLER_NAME: "Responsable de Prueba SL",
  PUBLIC_CONTROLLER_NIF: "B00000000",
  PUBLIC_CONTROLLER_ADDRESS: "Calle de Prueba 1",
  PUBLIC_CONTACT_EMAIL: "privacidad@example.test",
};
const LANDING = ["es/index.html", "en/index.html"];
const LEGAL = ["privacidad/index.html", "en/privacy/index.html"];
const ALL = [...LANDING, ...LEGAL];

// One Astro build per distinct environment: every test reads its pages from it.
const builds = new Map();
function buildWith(extraEnv, pages = ALL) {
  // Empty (not deleted): process env wins over any local .env that Astro would also read.
  const env = { ...Object.fromEntries(Object.keys(VARS).map((k) => [k, ""])), CF_PAGES_BRANCH: "", PUBLIC_ANALYTICS_ENABLED: "", PUBLIC_CF_BEACON_TOKEN: "", ...extraEnv };
  const key = JSON.stringify(env);
  if (!builds.has(key)) builds.set(key, buildPages(env, ALL));
  return pages.map((page) => builds.get(key)[ALL.indexOf(page)]).join("");
}

const clean = (html) => assert.doesNotMatch(html, /\{\{|⟦|undefined|\[object/);

test("with all variables, every value is shown and no placeholder is left", () => {
  const html = buildWith(VARS);
  clean(html);
  for (const v of Object.values(VARS)) assert.ok(html.includes(v), `missing value: ${v}`);
  assert.doesNotMatch(html, /\[(pendiente|pending):/);
});

test("without variables, marked placeholders are shown and nothing is broken", () => {
  const html = buildWith({});
  clean(html);
  for (const m of ["[pendiente: responsable]", "[pendiente: correo de contacto]", "[pending: data controller]"]) {
    assert.ok(html.includes(m), `missing placeholder: ${m}`);
  }
});

test("NIF and address appear only in the legal notice pages", () => {
  const landing = buildWith(VARS, LANDING);
  assert.ok(!landing.includes(VARS.PUBLIC_CONTROLLER_NIF) && !landing.includes(VARS.PUBLIC_CONTROLLER_ADDRESS));
});

test("the form and the footer link to the privacy page and the legal notice", () => {
  for (const [page, path, anchor] of [[LANDING[0], "/privacidad/", "aviso-legal"], [LANDING[1], "/en/privacy/", "legal-notice"]]) {
    const html = buildWith(VARS, [page]);
    assert.equal(html.split(`href="${path}"`).length - 1, 2);
    assert.ok(html.includes(`href="${path}#${anchor}"`));
  }
});

test("both legal pages cover Turnstile, the legal notice and their own canonical", () => {
  for (const [page, path, other, anchor] of [
    [LEGAL[0], "/privacidad/", "/en/privacy/", "aviso-legal"],
    [LEGAL[1], "/en/privacy/", "/privacidad/", "legal-notice"],
  ]) {
    const html = buildWith(VARS, [page]);
    assert.match(html, /Cloudflare Turnstile/);
    assert.ok(html.includes(`id="${anchor}"`));
    assert.ok(html.includes(`<link rel="canonical" href="https://getsibela.com${path}">`));
    assert.ok(html.includes(`href="${other}"`), "language selector");
  }
});

test("the analytics text appears only with the flag on and a valid token", () => {
  const texts = [/Cloudflare Web Analytics/, /durante 7 días y, después/, /, además de medición de visitas\./, /for 7 days and, after that/, /, as well as visit measurement\./];
  const off = buildWith(VARS, LEGAL);
  for (const t of texts) assert.doesNotMatch(off, t);
  assert.doesNotMatch(buildWith({ ...VARS, PUBLIC_ANALYTICS_ENABLED: "true" }, LEGAL), /Web Analytics/);
  const on = buildWith({ ...VARS, PUBLIC_ANALYTICS_ENABLED: "true", PUBLIC_CF_BEACON_TOKEN: "0".repeat(32) }, LEGAL);
  for (const t of texts) assert.match(on, t);
  clean(on);
});

test("production builds fail when a variable is missing", () => {
  assert.throws(() => buildWith({ ...VARS, PUBLIC_CONTROLLER_NIF: "", CF_PAGES_BRANCH: "main" }, LEGAL), /Missing build variables for production: PUBLIC_CONTROLLER_NIF/);
  clean(buildWith({ ...VARS, CF_PAGES_BRANCH: "main" }, LEGAL));
});
