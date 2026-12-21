import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

let out;
const read = (p) => readFileSync(join(out, p), "utf8");

before(() => {
  out = mkdtempSync(join(tmpdir(), "sibela-seo-"));
  execFileSync(process.execPath, ["node_modules/astro/astro.js", "build", "--outDir", out], { stdio: "pipe" });
});
after(() => rmSync(out, { recursive: true, force: true }));

test("/ and /es/ are Spanish, /en/ is English, rendered without JS", () => {
  const es = read("es/index.html");
  assert.equal(read("index.html"), es);
  const en = read("en/index.html");
  assert.match(es, /<html lang="es"/);
  assert.match(es, /Cada rincón, listo para contarte su historia/);
  assert.match(en, /<html lang="en"/);
  assert.match(en, /Every corner, ready to tell its story/);
  assert.doesNotMatch(en, /Solicita una demo/);
  for (const html of [es, en]) assert.doesNotMatch(html, /<script|navigator\.language/);
});

test("each page has its own canonical and the full hreflang set", () => {
  const es = read("es/index.html");
  const en = read("en/index.html");
  // "/" serves the same Spanish page, so its canonical also points to /es/.
  assert.match(es, /<link rel="canonical" href="https:\/\/getsibela\.com\/es\/">/);
  assert.match(en, /<link rel="canonical" href="https:\/\/getsibela\.com\/en\/">/);
  for (const html of [es, en]) {
    assert.match(html, /hreflang="es" href="https:\/\/getsibela\.com\/es\/"/);
    assert.match(html, /hreflang="en" href="https:\/\/getsibela\.com\/en\/"/);
    assert.match(html, /hreflang="x-default" href="https:\/\/getsibela\.com\/es\/"/);
  }
});

test("404.html exists and is not indexable", () => {
  assert.ok(existsSync(join(out, "404.html")), "404.html is missing");
  const html = read("404.html");
  assert.match(html, /noindex/);
  assert.doesNotMatch(html, /Solicita una demo/);
});

test("robots.txt and sitemap.xml point at the production host", () => {
  const robots = read("robots.txt");
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Sitemap: https:\/\/getsibela\.com\/sitemap\.xml/);
  const sitemap = read("sitemap.xml");
  assert.match(sitemap, /<loc>https:\/\/getsibela\.com\/es\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/getsibela\.com\/en\/<\/loc>/);
});
