// Public build variables for the legal footer and the lead form (no secrets).
// Each one falls back to a visible, marked placeholder so the page never shows broken text.
export const LEGAL_VARS = {
  PUBLIC_CONTROLLER_NAME: { es: "responsable", en: "data controller" },
  PUBLIC_PRIVACY_EMAIL: { es: "correo de privacidad", en: "privacy email" },
  PUBLIC_RETENTION: { es: "plazo de conservación", en: "retention period" },
};

export const PLACEHOLDER_MARK = { es: "pendiente", en: "pending" };

export function legalValue(env, name, lang) {
  const v = (env[name] ?? "").trim();
  return v || `[${PLACEHOLDER_MARK[lang]}: ${LEGAL_VARS[name][lang]}]`;
}

export function legalLine(env, lang) {
  const v = (n) => legalValue(env, n, lang);
  return lang === "en"
    ? `Controller: ${v("PUBLIC_CONTROLLER_NAME")} · Privacy contact: ${v("PUBLIC_PRIVACY_EMAIL")} · Retention: ${v("PUBLIC_RETENTION")} · Legal text pending review by the lawyer`
    : `Responsable: ${v("PUBLIC_CONTROLLER_NAME")} · Contacto de privacidad: ${v("PUBLIC_PRIVACY_EMAIL")} · Conservación: ${v("PUBLIC_RETENTION")} · Texto legal pendiente de revisión del abogado`;
}
