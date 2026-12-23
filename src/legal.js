// Public build variables for the legal pages and the lead form (no secrets).
// Each one falls back to a visible, marked placeholder so the page never shows broken text.
export const LEGAL_VARS = {
  PUBLIC_CONTROLLER_NAME: { es: "responsable", en: "data controller" },
  PUBLIC_CONTROLLER_NIF: { es: "NIF", en: "tax ID" },
  PUBLIC_CONTROLLER_ADDRESS: { es: "dirección", en: "address" },
  PUBLIC_CONTACT_EMAIL: { es: "correo de contacto", en: "contact email" },
};

const PLACEHOLDER_MARK = { es: "pendiente", en: "pending" };

const placeholder = (what, lang) => `[${PLACEHOLDER_MARK[lang]}: ${what}]`;

export function legalValue(env, name, lang) {
  const v = (env[name] ?? "").trim();
  return v || placeholder(LEGAL_VARS[name][lang], lang);
}

export const LEGAL_PATHS = { es: "/privacidad/", en: "/en/privacy/" };
export const LEGAL_ANCHORS = { es: "aviso-legal", en: "legal-notice" };
// Date the text is published in production.
export const LEGAL_DATE = { es: "23 de diciembre de 2026", en: "23 December 2026" };

// Set by Cloudflare Pages at build time; anything other than main is a test environment.
const isProduction = (env) => env.CF_PAGES_BRANCH === "main";
export const isPreview = () => !isProduction(process.env);

// Production must never publish a placeholder: the build fails instead.
export function assertLegalVars(env) {
  if (!isProduction(env)) return;
  const missing = Object.keys(LEGAL_VARS).filter((name) => !(env[name] ?? "").trim());
  if (missing.length) throw new Error(`Missing build variables for production: ${missing.join(", ")}`);
}
