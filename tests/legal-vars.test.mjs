import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "./build.mjs";

const VARS = {
  PUBLIC_CONTROLLER_NAME: "Responsable de Prueba SL",
  PUBLIC_CONTROLLER_NIF: "B00000000",
  PUBLIC_CONTROLLER_ADDRESS: "Calle de Prueba 1",
  PUBLIC_CONTACT_EMAIL: "privacidad@example.test",
  PUBLIC_RETENTION: "12 meses de prueba",
};

function buildBoth(extraEnv) {
  // Empty (not deleted): process env wins over any local .env that Astro would also read.
  const env = { ...Object.fromEntries(Object.keys(VARS).map((k) => [k, ""])), ...extraEnv };
  return build(env, ["index.html", "en/index.html"]);
}

const broken = (html) => assert.doesNotMatch(html, /\{\{|undefined|\[object/);

test("with all variables, values appear in ES and EN and no placeholder is left", () => {
  const html = buildBoth(VARS);
  broken(html);
  for (const v of Object.values(VARS)) {
    assert.ok(html.includes(v), `missing value: ${v}`);
    assert.equal(html.split(v).length - 1, 2, `${v} should appear once in the ES page and once in the EN page`);
  }
  // The privacy notice of the form stays a placeholder until Legal provides it (#248).
  for (const footer of html.match(/<footer[\s\S]*?<\/footer>/g)) assert.doesNotMatch(footer, /\[(pendiente|pending):/);
});

test("without variables, marked placeholders are shown and nothing is broken", () => {
  const html = buildBoth({});
  broken(html);
  for (const m of ["[pendiente: responsable]", "[pendiente: correo de contacto]", "[pendiente: plazo de conservación]", "[pending: data controller]"]) {
    assert.ok(html.includes(m), `missing placeholder: ${m}`);
  }
});

test("one missing variable only placeholders that one", () => {
  const { PUBLIC_RETENTION, ...rest } = VARS;
  const html = buildBoth(rest);
  broken(html);
  assert.ok(html.includes(VARS.PUBLIC_CONTACT_EMAIL));
  assert.ok(html.includes("[pendiente: plazo de conservación]"));
  assert.ok(!html.includes("[pendiente: responsable]"));
});
