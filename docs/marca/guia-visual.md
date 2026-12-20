# Guía visual: «Noche y voz»

Dirección elegida en #83. Los valores viven solo en [`src/tokens.css`](../../src/tokens.css): aquí se explica cómo usarlos. La app los aplica desde `src/main.tsx` y `src/style.css`.

**Omeria es un nombre de muestra, sin aprobar.** El sistema no depende del nombre.

## Marca

- Idea: «Pregúntale al lugar».
- Lema: «Escucha. Pregunta. Descubre.» / “Listen. Ask. Discover.”
- Carácter: curiosa sin ser infantil, cercana sin ser colega, rigurosa sin ser académica, viva sin ser ruidosa.

## Logo

Cuadrado redondeado con un círculo dentro y, a su derecha, el nombre entero. El círculo no hace de letra O.

Proporciones sobre un cuadrado de 28: radio 9, círculo de 13, trazo de 2 y halo de 3 (el color del anillo al 20 %). Separación con el nombre: un tercio del lado. Nombre en `--font-display`. Colores: `--mark-bg` y `--mark-ring`.

## Color

| Token | Uso |
|---|---|
| `--color-bg` | fondo de pantalla |
| `--color-surface` | botones secundarios y campos |
| `--color-ink` | texto |
| `--color-muted` | texto secundario |
| `--color-primary` | acción principal, bordes de controles, foco |
| `--color-on-primary` | texto e iconos sobre `primary` |
| `--color-lantern` | la voz de la guía |
| `--color-line` | separadores decorativos |
| `--color-error`, `--color-error-bg` | solo errores |

- En la interfaz, el farol (ámbar) señala que habla la guía. Fuera de eso solo aparece en el logo sobre fondo oscuro y en la pegatina.
- El rojo significa error. Terminar la conversación no es un error.
- Modo claro y oscuro según el ajuste del teléfono.
- `--color-line` no llega a 3:1: no puede ser el único borde de un control.
- De día, el halo farol contrasta poco con el fondo: lleva anillos ciruela y el estado va siempre escrito.

Contraste calculado: texto 16:1; secundario 6,7:1 (día) y 9,2:1 (noche); error sobre su fondo 6,3:1 y 7,5:1; botón principal 12:1 y 8,6:1; pegatina 10:1, «Descubre.» 6,8:1.

## Tipografía

| Uso | Letra | Tamaño | Interlínea |
|---|---|---|---|
| Lema y títulos | `--font-display` 400 | `--text-tagline` | `--leading-tight` |
| Estado de la voz | `--font-body` 700 | `--text-status` | `--leading-tight` |
| Nombre del lugar | `--font-body` 700 | `--text-large` | `--leading-body` |
| Texto y botones | `--font-body` 400 / 700 | `--text-body` | `--leading-body` |
| Notas | `--font-body` 400 | `--text-note` (mínimo) | `--leading-body` |

Young Serif solo tiene peso 400: no usar negrita simulada. Sin mayúsculas sostenidas ni espaciado ancho en las etiquetas. Ambas letras son SIL OFL (web e impresión); archivos y licencias en [`src/assets/fonts`](../../src/assets/fonts), servidos desde el propio dominio.

## Espaciado y forma

- Una columna, ancho máximo `--size-column`, márgenes laterales `--space-page-x` (22 px), texto alineado a la izquierda; el orbe y su estado, centrados.
- Escala `--space-1` a `--space-7`. Dentro de un grupo, 1–3; entre grupos, 5–7.
- Zona táctil mínima `--size-touch`.
- `--radius-field` en campos y avisos, `--radius-button` en botones, `--radius-round` en el orbe.

## Componentes

| Componente | Reglas |
|---|---|
| Botón principal | Alto `--size-button`, ancho completo, fondo `primary`, texto `on-primary`, icono de micrófono. |
| Botón de terminar | Mismo tamaño, fondo `surface`, borde `primary`, texto `ink`, cuadrado `primary`. |
| Selector de idioma | Alto mínimo `--size-touch`, fondo `surface`, borde `primary`, etiqueta visible encima. |
| Aviso de error | Fondo `error-bg`, texto `error`, signo «!»; dice qué ha pasado y qué hacer. |
| Nota de privacidad | `--text-note`, color `muted`, bajo el botón. |
| Foco | Contorno de 3 px `primary`, separado 4 px. |
| Desactivado | Opacidad 0,75 y texto que explique la espera («Conectando…»). |

## Orbe

`--size-orb` (156 px), núcleo `--size-orb-core` (76 px) y cinco barras. En pantallas bajas, 12 px menos.

| Estado en el código | Tokens | Aspecto | Movimiento |
|---|---|---|---|
| `idle` | `--orb-idle-*` | barras como puntos, sin anillos | ninguno |
| `connecting` | `--orb-idle-*` | dos anillos discontinuos | `--motion-connecting` |
| `listening` | `--orb-idle-*` | un anillo | respira, `--motion-listening` |
| `user-speaking` | `--orb-user-*` | halo intenso, dos anillos | ondas, `--motion-user` |
| `agent-speaking` | `--orb-guide-*` | halo farol, dos anillos | ondas, `--motion-guide` |

Con error no hay orbe ni descripción: el título con punto rojo y el aviso ocupan su sitio.

Nada se mueve entre estados: el panel de voz tiene alto fijo y el aviso de idioma bloqueado tiene su línea reservada. A 360 × 640 la cabecera y el botón se ven sin desplazar.

Con «reducir movimiento» todo queda quieto; color, forma y texto distinguen el estado.

## Pegatina

90 × 120 mm (`viewBox` 900 × 1200), con los tokens `--sticker-*`. De arriba abajo:

1. Logo: cuadrado de 72 con fondo `--sticker-ink` y anillo farol; nombre a 52.
2. Lema en tres líneas, Young Serif a 92, interlínea 100; «Descubre.» en `--sticker-accent`.
3. «Pregúntale al lugar. Sin instalar nada.», Figtree a 34.
4. QR de 400 (40 mm), negro sobre una caja blanca. Nunca invertido ni teñido.
5. Pie desde y = 1050: nombre del lugar y ciudad con idiomas.

Para imprimir, convertir los textos a trazados.

## Pendiente

- Prueba impresa: color real, lectura de día y de noche, y escaneo del QR.
- Nombre definitivo y su logotipo.
