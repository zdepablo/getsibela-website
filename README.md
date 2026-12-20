# getsibela-website

Landing de captación de Sibela (#249). HTML y CSS estáticos, sin build; textos ES/EN con selector (`src/i18n.js`, el español vive en `index.html`).

## Ver en local

```sh
npx serve .
```

## Design system «Noche y voz»

`src/tokens.css`, `src/assets/fonts/` y `docs/marca/guia-visual.md` son copia literal de zdepablo/HerIA, commit `a2fa161` (PR #85). No se editan aquí: los cambios se proponen primero en HerIA.

## Pendiente

- Formulario sin conectar (botón desactivado): #248.
- Aviso de privacidad y razón social del pie: #232.
- Cabecera: provisional hasta tener el Doc de #247 (cabecera B).
- Medición básica y Lighthouse móvil ≥ 90: siguiente tramo.
- No hay tests ni CI propios todavía.
