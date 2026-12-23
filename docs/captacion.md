# Captación de leads (#248)

Formulario de la landing → `POST /api/leads` (`functions/api/leads.js`, Pages Function) → Turnstile → KV.
Diseño: [HerIA#248](https://github.com/zdepablo/HerIA/issues/248#issuecomment-7945476360).

No se usa `wrangler.toml`: la configuración vive en el panel del proyecto Pages `getsibela-website`.

## Configuración (Pages)

| Nombre | Tipo | Preview | Production |
|---|---|---|---|
| `TURNSTILE_SECRET_KEY` | secreto | widget preview | widget producción |
| `LEADS` | binding KV | `getsibela-leads-preview` | `getsibela-leads-prod` |
| `TURNSTILE_HOSTNAMES` | variable | `.getsibela-website.pages.dev` | `getsibela.com,www.getsibela.com` |
| `LEADS_TTL_SECONDS` | variable | `604800` | `31536000` |
| `NEWS_TTL_SECONDS` | variable | `604800` | `0` (sin caducidad) |
| `PUBLIC_ANTISPAM_SITEKEY` | variable de build | sitekey preview | sitekey producción |
| `PUBLIC_LEADS_ENDPOINT` | variable de build | `/api/leads` | `/api/leads` |

Si falta una variable de la función, responde 503. Tras cambiar variables o bindings hay que volver a desplegar.

**Producción:** `PUBLIC_LEADS_ENDPOINT` y la sitekey son el interruptor. No se ponen hasta tener responsable, texto de privacidad y el «sí» de zdepablo.

Variables de build opcionales: `PUBLIC_CTA_ES` y `PUBLIC_CTA_EN`.

Las del responsable (`PUBLIC_CONTROLLER_NAME`, `_NIF`, `_ADDRESS` y `PUBLIC_CONTACT_EMAIL`, ver `.env.example`) son obligatorias en producción: sin ellas el build de `main` falla. En preview, usar datos ficticios.

## Datos

- `lead:<fecha>:<uuid>`: campos del formulario y `createdAt`. Sin IP ni token. Caduca según `LEADS_TTL_SECONDS`.
- `news:<uuid>`: solo si se marcó la casilla. `email`, `consentAt`, `lang`, `consentText`, `hostname`.
- No hay aviso de lead nuevo: se consultan en el panel de KV.

## Baja de novedades (manual)

En el panel de KV, listar el prefijo `news:` y borrar **todas** las entradas con ese email (puede haber varias).

## Pruebas

`npm test` (función con KV y siteverify simulados, script del formulario y build).

Manual en preview: enviar un lead ficticio, verlo en KV con su caducidad (y la entrada `news:`), borrarlo y revisar en DevTools → Application qué guarda Turnstile.
Las claves de prueba de Turnstile no sirven: la función rechaza su `hostname`.

## Retirada

Quitar `PUBLIC_LEADS_ENDPOINT` y redesplegar. Para desmontar: revertir la PR, exportar o borrar los leads y eliminar namespaces, widgets y secreto.
