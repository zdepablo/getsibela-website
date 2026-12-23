import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Builds the site with the given environment and returns the requested pages, one string each.
export function buildPages(env, pages) {
  const out = mkdtempSync(join(tmpdir(), "sibela-"));
  execFileSync(process.execPath, ["node_modules/astro/astro.js", "build", "--outDir", out], { env: { ...process.env, ...env }, stdio: "pipe" });
  const html = pages.map((p) => readFileSync(join(out, p), "utf8"));
  rmSync(out, { recursive: true, force: true });
  return html;
}

export const build = (env, pages) => buildPages(env, pages).join("");
