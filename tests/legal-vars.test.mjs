import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const VARS = {
  PUBLIC_CONTROLLER_NAME: "Responsable de Prueba SL",
  PUBLIC_CONTACT_EMAIL: "privacidad@example.test",
  PUBLIC_RETENTION: "12 meses de prueba",
};

function build(extraEnv) {
  const out = mkdtempSync(join(tmpdir(), "sibela-"));
  const env = { ...process.env, ...extraEnv };
  // Empty (not deleted): process env wins over any local .env that Astro would also read.
  for (const k of Object.keys(VARS)) if (!(k in extraEnv)) env[k] = "";
  execFileSync(process.execPath, ["node_modules/astro/astro.js", "build", "--outDir", out], { env, stdio: "pipe" });
  const html = readFileSync(join(out, "index.html"), "utf8") + readFileSync(join(out, "en", "index.html"), "utf8");
  rmSync(out, { recursive: true, force: true });
  return html;
}

const broken = (html) => assert.doesNotMatch(html, /\{\{|undefined|\[object/);

test("with all variables, values appear in ES and EN and no placeholder is left", () => {
  const html = build(VARS);
  broken(html);
  for (const v of Object.values(VARS)) {
    assert.ok(html.includes(v), `missing value: ${v}`);
    assert.equal(html.split(v).length - 1, 2, `${v} should appear once in the ES page and once in the EN page`);
  }
  assert.doesNotMatch(html, /\[(pendiente|pending):/);
});

test("without variables, marked placeholders are shown and nothing is broken", () => {
  const html = build({});
  broken(html);
  for (const m of ["[pendiente: responsable]", "[pendiente: correo de contacto]", "[pendiente: plazo de conservación]", "[pending: data controller]"]) {
    assert.ok(html.includes(m), `missing placeholder: ${m}`);
  }
});

test("one missing variable only placeholders that one", () => {
  const { PUBLIC_RETENTION, ...rest } = VARS;
  const html = build(rest);
  broken(html);
  assert.ok(html.includes(VARS.PUBLIC_CONTACT_EMAIL));
  assert.ok(html.includes("[pendiente: plazo de conservación]"));
  assert.ok(!html.includes("[pendiente: responsable]"));
});
