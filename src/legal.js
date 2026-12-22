// Public build variables for the legal footer and the lead form (no secrets).
// Each one falls back to a visible, marked placeholder so the page never shows broken text.
export const LEGAL_VARS = {
  PUBLIC_CONTROLLER_NAME: { es: "responsable", en: "data controller" },
  PUBLIC_CONTROLLER_NIF: { es: "NIF", en: "tax ID" },
  PUBLIC_CONTROLLER_ADDRESS: { es: "dirección", en: "address" },
  PUBLIC_CONTACT_EMAIL: { es: "correo de contacto", en: "contact email" },
  PUBLIC_RETENTION: { es: "plazo de conservación", en: "retention period" },
};

export const PLACEHOLDER_MARK = { es: "pendiente", en: "pending" };

export const placeholder = (what, lang) => `[${PLACEHOLDER_MARK[lang]}: ${what}]`;

export function legalValue(env, name, lang) {
  const v = (env[name] ?? "").trim();
  return v || placeholder(LEGAL_VARS[name][lang], lang);
}

export function legalLine(env, lang) {
  const v = (n) => legalValue(env, n, lang);
  return lang === "en"
    ? `Controller: ${v("PUBLIC_CONTROLLER_NAME")} · Tax ID: ${v("PUBLIC_CONTROLLER_NIF")} · Address: ${v("PUBLIC_CONTROLLER_ADDRESS")} · Contact: ${v("PUBLIC_CONTACT_EMAIL")} · Retention: ${v("PUBLIC_RETENTION")} · Legal text pending review by the lawyer`
    : `Responsable: ${v("PUBLIC_CONTROLLER_NAME")} · NIF: ${v("PUBLIC_CONTROLLER_NIF")} · Dirección: ${v("PUBLIC_CONTROLLER_ADDRESS")} · Contacto: ${v("PUBLIC_CONTACT_EMAIL")} · Conservación: ${v("PUBLIC_RETENTION")} · Texto legal pendiente de revisión del abogado`;
}
