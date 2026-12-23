import { defineConfig } from "astro/config";
import { assertLegalVars } from "./src/legal.js";

assertLegalVars(process.env);

// Static output: Cloudflare Pages serves `dist/`.
export default defineConfig({ output: "static", site: "https://getsibela.com" });
