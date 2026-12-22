# getsibela-website

Landing de captación de Sibela (#249). Astro estático (`dist/`); textos ES/EN con selector; ES y EN se generan en build (`src/strings.js`, `/es/` y `/en/` (`/` sirve el español con canonical a `/es/`), sin JS). Incluye `404.html`, `robots.txt`, `sitemap.xml`, `canonical` y `hreflang`.

## Ver en local

```sh
npm ci
npm run dev      # desarrollo
npm run build    # genera dist/
```

## Design system «Noche y voz»

`src/tokens.css`, `src/assets/fonts/` y `docs/marca/guia-visual.md` son copia literal de zdepablo/HerIA, commit `a2fa161` (PR #85). No se editan aquí: los cambios se proponen primero en HerIA.

## Pendiente

- Formulario de captación (#248): se activa con las variables descritas en [`docs/captacion.md`](docs/captacion.md); sin ellas el botón queda desactivado.
- Aviso de privacidad y razón social del pie: #232 (placeholder visible «pendiente de revisión del abogado»; no se redacta texto legal aquí).
- Cabecera: provisional hasta tener el Doc de #247 (cabecera B).
- Medición básica y Lighthouse móvil ≥ 90: siguiente tramo.
- No hay tests ni CI propios todavía.

## Cabeceras de seguridad

`public/_headers` (lo aplica Cloudflare Pages): HSTS sin `preload`, bloqueo de iframes (obligatorio) y CSP en `Report-Only` (#296). Un script, iframe o recurso externo nuevo (p. ej. Turnstile, #248) hay que añadirlo a la CSP. Para verlas en local: `npm run build && npx wrangler pages dev dist` (`npm run preview` no aplica `_headers`).
