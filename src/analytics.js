// Cloudflare Web Analytics beacon (#279). Off unless the flag is exactly "true" and the token looks valid.
// The token is public (it ends up in the page); a build variable change needs a redeploy to apply.
export function beaconToken(env) {
  if ((env.PUBLIC_ANALYTICS_ENABLED ?? "").trim() !== "true") return null;
  const token = (env.PUBLIC_CF_BEACON_TOKEN ?? "").trim();
  return /^[A-Za-z0-9]{16,64}$/.test(token) ? token : null;
}

// Privacy-policy fragments for the analytics (Legal, #279). Returned only with the flag on, so the
// future /privacidad page (#90) can include them without showing them when analytics is off.
// The contact email comes from the legal variables, never as a visible {{...}}.
import { legalValue } from "./legal.js";

const enabled = (env) => (env.PUBLIC_ANALYTICS_ENABLED ?? "").trim() === "true";

export function analyticsNotice(env, lang) {
  if (!enabled(env)) return null;
  const mail = legalValue(env, "PUBLIC_CONTACT_EMAIL", lang);
  return lang === "en"
    ? {
        purpose: `To measure visits to the site, using Cloudflare Web Analytics: page visited, referring site, country, device type, browser, operating system and loading times. We use this only to produce statistics and improve the site, not to identify you or track you on other sites. To receive this data, Cloudflare processes your IP address. Legal basis: our legitimate interest in understanding how the site performs (Art. 6(1)(f) GDPR). You can object by writing to ${mail}.`,
        retention: "Visit data: Cloudflare keeps the full detail for 7 days and, after that, only a reduced portion for statistics.",
        sharing: "visit measurement",
        cookies: "We measure visits with Cloudflare Web Analytics, which does not place cookies or identifiers on your device.",
      }
    : {
        purpose: `Medir las visitas a la web, con Cloudflare Web Analytics: página visitada, web de procedencia, país, tipo de dispositivo, navegador, sistema operativo y tiempos de carga. Lo usamos solo para obtener estadísticas y mejorar la web, no para identificarte ni seguirte en otras webs. Para recibir estos datos, Cloudflare trata tu dirección IP. Base jurídica: nuestro interés legítimo en saber cómo funciona la web (art. 6.1.f RGPD). Puedes oponerte escribiendo a ${mail}.`,
        retention: "Datos de visitas: Cloudflare conserva el detalle durante 7 días y, después, solo una parte reducida para las estadísticas.",
        sharing: "medición de visitas",
        cookies: "Medimos visitas con Cloudflare Web Analytics, que no instala cookies ni identificadores en tu dispositivo.",
      };
}
