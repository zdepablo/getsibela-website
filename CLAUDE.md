# CLAUDE.md — getsibela-website

Reglas para agentes que trabajan en este repo. Las reglas comunes de Buzz están en `C:/Users/zesar/.buzz/CLAUDE.md`. Algunas reglas se trasladaron desde el repo HerIA cuando aplican aquí; las específicas de HerIA (ElevenLabs, agente de voz, Workers de la app) no se aplican.

## Worktrees
- Trabaja en tu worktree: `work/getsibela-website-<agente>` (`getsibela-website-ingenieria`, `getsibela-website-cloud`, `getsibela-website-devops`). No edites en `work/getsibela-website` (copia principal).
- Al empezar una tarea: `git fetch origin` y `git switch -c <tipo>/<tema> origin/main`.

## Ramas y PRs
- Cada tarea va en su propia rama `<tipo>/<tema>`, creada desde `origin/main`.
- Todo llega a `main` por PR. No empujes directamente a `main`.
- La PR lleva `Closes #N` para enlazar la issue.
- Documenta en la PR qué checks cubre y cómo ejecutarlos en local.
- Antes de hacer push, ejecuta los checks que existan en el proyecto (build, tests). Si no hay ninguno todavía, dilo en la PR.
- No añadas cambios que no estén descritos en la propuesta; si aparecen, menciónalos en la PR.

## Seguridad y secretos
- No expongas secretos al cliente, en logs ni en Git. Guárdalos en el gestor de secretos del proyecto, nunca en el repo.
- Cualquier cambio en secretos o variables de entorno de CI se consulta antes con zdepablo.
- Los cambios en middleware de seguridad (guards de origen, auth, rate limiting, headers) requieren revisión cruzada antes del merge.

## Nombres y CI
- Nombre visible de workflows y jobs en inglés. Los steps pueden estar en español.
- Un workflow que solo se lanza con `workflow_dispatch` lleva el sufijo «(manual)».
- «Preview» se reserva para el despliegue de preview. No renombres ficheros de workflow ni secretos sin acuerdo previo.

## Build y artefactos
- No edites carpetas generadas (`dist/`, `node_modules/`) ni las subas a Git.
- Actualiza este fichero solo cuando cambie el flujo de desarrollo (nuevos comandos, convenciones o despliegue).

## Estado actual
- El repo tiene solo un README inicial. El contenido del sitio aún no existe; no asumas stack ni comandos hasta que haya un cambio que los defina.
- Si el sitio se despliega en Cloudflare, usa el CLI `cf` si no hay configuración de Wrangler; el detalle se documentará cuando haya despliegue.
