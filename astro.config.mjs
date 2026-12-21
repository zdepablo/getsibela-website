import { defineConfig } from "astro/config";

// Static output: Cloudflare Pages serves `dist/`.
export default defineConfig({ output: "static", site: "https://getsibela.com" });
