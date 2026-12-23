# Web Analytics (#279)

Cloudflare Web Analytics on getsibela.com: free, no cookies. Controlled by a flag; **off by default**.

## Variables (Pages, build variables)

| Variable | Value | Effect |
|---|---|---|
| `PUBLIC_ANALYTICS_ENABLED` | `true` | The only value that turns it on. Absent or anything else: no beacon, no request to Cloudflare Insights. |
| `PUBLIC_CF_BEACON_TOKEN` | site token (public) | Required with the flag. If missing or malformed, no beacon is included. |

The token is public (it ends up in the page), so it is not a secret.

## Apply and revert

Build variables are read at build time: a change takes effect **on the next deploy**. To turn off, set the flag to `false` (or remove it) and redeploy.

## Zone setting

Automatic Web Analytics injection in the zone must stay disabled so the flag is the only switch. Otherwise Cloudflare adds the beacon even with the flag off.

## CSP

`public/_headers` already allows `static.cloudflareinsights.com` (script-src) and `cloudflareinsights.com` (connect-src).

## Gate

Turning it on in production needs Legal's confirmation of the required notice and zdepablo's approval. After enabling, check in production: visits appear, no cookies are set and no new CSP violations are reported.

## Tests

`npm test` (`tests/analytics.test.mjs`): flag on with token, flag absent, flag `false`, and flag on with an invalid token.

## Privacy text (Legal, 23 Dec)

`analyticsNotice(env, lang)` in `src/analytics.js` returns the four fragments (purpose, retention, sharing, cookies) in ES/EN, or `null` when no beacon is included (flag off or invalid token). The `/privacidad/` and `/en/privacy/` pages (#90) render them through it. **Do not turn the flag on in production until those pages are published there.**
