// Cloudflare Web Analytics beacon (#279). Off unless the flag is exactly "true" and the token looks valid.
// The token is public (it ends up in the page); a build variable change needs a redeploy to apply.
export function beaconToken(env) {
  if ((env.PUBLIC_ANALYTICS_ENABLED ?? "").trim() !== "true") return null;
  const token = (env.PUBLIC_CF_BEACON_TOKEN ?? "").trim();
  return /^[A-Za-z0-9]{16,64}$/.test(token) ? token : null;
}
